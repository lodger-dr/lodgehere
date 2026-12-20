import type { RoleConflict, UserSession } from "../context/AuthContext";
import type { UserRole } from "../types/models";

export const getDashboardRoute = (role: UserRole): string => {
  switch (role) {
    case "admin":
      return "/oluwaferanmitheadmin";
    case "landlord":
      return "/app/landlord";
    default:
      return "/app/explore";
  }
};

export const getProtectedRouteRole = (path: string): UserRole | null => {
  if (path === "/app/admin" || path.startsWith("/app/admin/")) return "admin";
  if (path === "/app/landlord" || path.startsWith("/app/landlord/")) return "landlord";
  if (path === "/app/student" || path.startsWith("/app/student/")) return "student";
  return null;
};

export const isEntryRoute = (route: string): boolean =>
  route === "/" ||
  route === "/app" ||
  route.startsWith("/app/get-started") ||
  route.startsWith("/app/auth");

interface AuthenticatedRedirectParams {
  route: string;
  user: UserSession;
  roleConflict: RoleConflict | null;
  isStudentIncomplete: boolean;
  isLandlordIncomplete: boolean;
}

/**
 * Computes the target route for an authenticated user so that:
 * - Landing / auth-entry routes ("/", "/app", "/app/get-started", "/app/auth/*")
 *   never render for signed-in users.
 * - Completed users go straight to their role dashboard.
 * - Incomplete users resume at their appropriate onboarding step.
 */
export const getAuthenticatedRedirectRoute = ({
  route,
  user,
  roleConflict,
  isStudentIncomplete,
  isLandlordIncomplete
}: AuthenticatedRedirectParams): string | null => {
  if (roleConflict) {
    return route !== "/app/account-conflict" ? "/app/account-conflict" : null;
  }

  if (!user.role_confirmed && user.role !== "admin") {
    return route !== "/app/onboarding/role" ? "/app/onboarding/role" : null;
  }

  const entry = isEntryRoute(route);

  if (user.role === "admin") {
    if (
      entry ||
      route === "/app/admin" ||
      route.startsWith("/app/admin/") ||
      route.startsWith("/app/onboarding") ||
      route === "/app/account-conflict"
    ) {
      return "/oluwaferanmitheadmin";
    }
    return null;
  }

  if (user.role === "landlord") {
    if (isLandlordIncomplete) {
      if (!route.startsWith("/app/onboarding/landlord")) {
        // Navigate to base landlord onboarding route so LandlordOnboardingFlow.computeInitialStep()
        // resumes from the appropriate step (profile, draft listing step, or notifications).
        return "/app/onboarding/landlord";
      }
      return null;
    }
    if (entry || route.startsWith("/app/onboarding") || route === "/app/account-conflict") {
      return "/app/landlord";
    }
    return null;
  }

  // Student role
  if (isStudentIncomplete) {
    if (!route.startsWith("/app/onboarding")) {
      if (!user.full_name?.trim()) return "/app/onboarding/name";
      if (!user.school_id) return "/app/onboarding/school";
      return "/app/onboarding/notifications";
    }
    return null;
  }

  if (entry || route.startsWith("/app/onboarding") || route === "/app/account-conflict") {
    return "/app/explore";
  }

  return null;
};
