import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Ship, Lock, User, Building2, Calendar, Eye, EyeOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { setAuthUser, setSelectedBranch, setSelectedFY, isAuthenticated } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import type { Branch, FinancialYear } from "@shared/schema";

const loginFormSchema = z.object({
  branchId: z.string().optional(),
  financialYearId: z.string().optional(),
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean().default(false),
});

type LoginFormValues = z.infer<typeof loginFormSchema>;

export default function LoginPage() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (isAuthenticated()) navigate("/dashboard");
  }, [navigate]);

  const { data: branches = [] } = useQuery<Branch[]>({
    queryKey: ["/api/branches"],
  });

  const { data: financialYears = [] } = useQuery<FinancialYear[]>({
    queryKey: ["/api/financial-years"],
  });

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      branchId: "",
      financialYearId: "",
      username: "",
      password: "",
      rememberMe: false,
    },
  });

  const loginMutation = useMutation({
    mutationFn: async (data: LoginFormValues) => {
      const res = await apiRequest("POST", "/api/auth/login", {
        username: data.username,
        password: data.password,
      });
      return res.json();
    },
    onSuccess: (data, variables) => {
      setAuthUser(data.user);
      const selectedBranch = branches.find(b => b.id === variables.branchId);
      const selectedFY = financialYears.find(fy => fy.id === variables.financialYearId);
      if (selectedBranch) setSelectedBranch({ id: selectedBranch.id, name: selectedBranch.name });
      if (selectedFY) setSelectedFY({ id: selectedFY.id, year: selectedFY.year });
      toast({ title: "Login Successful", description: `Welcome back, ${data.user.fullName}!` });
      navigate("/dashboard");
    },
    onError: (err: any) => {
      toast({ title: "Login Failed", description: err.message || "Invalid credentials", variant: "destructive" });
    },
  });

  const onSubmit = (data: LoginFormValues) => loginMutation.mutate(data);

  const branchOptions = branches.length > 0 ? branches : [{ id: "default", name: "CHENNAI", code: "CHN" }];
  const fyOptions = financialYears.length > 0 ? financialYears : [{ id: "default", year: "2025-2026" }];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-500/5 rounded-full blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.02)_1px,transparent_1px)] bg-[size:64px_64px]" />
      </div>

      <div className="w-full max-w-md mx-4 z-10">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-500 shadow-lg shadow-blue-500/30 mb-4">
            <Ship className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">LogiERP</h1>
          <p className="text-blue-300/70 text-sm mt-1">Logistics Enterprise Resource Planning</p>
        </div>

        <Card className="border-white/10 bg-white/5 backdrop-blur-xl shadow-2xl">
          <CardHeader className="pb-4">
            <CardTitle className="text-white text-xl text-center">Sign In</CardTitle>
            <CardDescription className="text-center text-blue-200/60">Enter your credentials to access the system</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                {/* Branch */}
                <FormField
                  control={form.control}
                  name="branchId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-blue-100/80 text-xs font-medium">Branch Name</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-white/8 border-white/15 text-white focus:border-blue-400" data-testid="select-branch">
                            <div className="flex items-center gap-2">
                              <Building2 className="w-3.5 h-3.5 text-blue-300/70" />
                              <SelectValue placeholder="Select Branch" />
                            </div>
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {branchOptions.map(b => (
                            <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Financial Year */}
                <FormField
                  control={form.control}
                  name="financialYearId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-blue-100/80 text-xs font-medium">Financial Year</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-white/8 border-white/15 text-white focus:border-blue-400" data-testid="select-financial-year">
                            <div className="flex items-center gap-2">
                              <Calendar className="w-3.5 h-3.5 text-blue-300/70" />
                              <SelectValue placeholder="Select Financial Year" />
                            </div>
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {fyOptions.map(fy => (
                            <SelectItem key={fy.id} value={fy.id}>{fy.year}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="w-full h-px bg-white/10" />

                {/* Username */}
                <FormField
                  control={form.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-blue-100/80 text-xs font-medium">Username</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-blue-300/70" />
                          <Input
                            {...field}
                            placeholder="Enter username"
                            className="pl-9 bg-white/8 border-white/15 text-white placeholder:text-white/30 focus:border-blue-400"
                            data-testid="input-username"
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Password */}
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-blue-100/80 text-xs font-medium">Password</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-blue-300/70" />
                          <Input
                            {...field}
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter password"
                            className="pl-9 pr-9 bg-white/8 border-white/15 text-white placeholder:text-white/30 focus:border-blue-400"
                            data-testid="input-password"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-300/70 hover:text-blue-200"
                          >
                            {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Remember Me */}
                <FormField
                  control={form.control}
                  name="rememberMe"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center gap-2">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            className="border-white/25 data-[state=checked]:bg-blue-500 data-[state=checked]:border-blue-500"
                            data-testid="checkbox-remember-me"
                          />
                        </FormControl>
                        <Label className="text-sm text-blue-100/70 cursor-pointer">Remember Me</Label>
                      </div>
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full bg-blue-500 hover:bg-blue-500 text-white font-semibold h-10 mt-2"
                  disabled={loginMutation.isPending}
                  data-testid="button-submit"
                >
                  {loginMutation.isPending ? "Signing In..." : "Submit"}
                </Button>

                <div className="flex justify-between pt-1">
                  <button
                    type="button"
                    className="text-xs text-blue-300/70 hover:text-blue-200 transition-colors"
                    data-testid="button-forgot-password"
                    onClick={() => toast({ title: "Password Reset", description: "Please contact your administrator." })}
                  >
                    Forgot Password?
                  </button>
                  <button
                    type="button"
                    className="text-xs text-blue-300/70 hover:text-blue-200 transition-colors"
                    data-testid="button-register"
                    onClick={() => navigate("/register")}
                  >
                    Register
                  </button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        <p className="text-center text-blue-200/30 text-xs mt-6">
          © 2025 LogiERP. All rights reserved.
        </p>
      </div>
    </div>
  );
}
