const AUTH_KEY = "erp_user";
const BRANCH_KEY = "erp_branch";
const FY_KEY = "erp_fy";

export interface AuthUser {
  id: string;
  username: string;
  fullName: string;
  role: string;
}

export function getAuthUser(): AuthUser | null {
  try {
    const data = localStorage.getItem(AUTH_KEY);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export function setAuthUser(user: AuthUser) {
  localStorage.setItem(AUTH_KEY, JSON.stringify(user));
}

export function clearAuthUser() {
  localStorage.removeItem(AUTH_KEY);
  localStorage.removeItem(BRANCH_KEY);
  localStorage.removeItem(FY_KEY);
}

export function getSelectedBranch(): { id: string; name: string } | null {
  try {
    const data = localStorage.getItem(BRANCH_KEY);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export function setSelectedBranch(branch: { id: string; name: string }) {
  localStorage.setItem(BRANCH_KEY, JSON.stringify(branch));
}

export function getSelectedFY(): { id: string; year: string } | null {
  try {
    const data = localStorage.getItem(FY_KEY);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export function setSelectedFY(fy: { id: string; year: string }) {
  localStorage.setItem(FY_KEY, JSON.stringify(fy));
}

export function isAuthenticated(): boolean {
  return getAuthUser() !== null;
}
