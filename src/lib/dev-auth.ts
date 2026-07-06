export const DEV_AUTH_TOKEN = "dev-ui-bypass";

export const isUiDevMode = () => process.env.NEXT_PUBLIC_SKIP_AUTH === "true";

export const getUiDevLandingPath = () =>
  process.env.NEXT_PUBLIC_DEV_LANDING === "admin" ? "/admin" : "/employee";

export type DevAuthUser = {
  id: string;
  role: "USER" | "ADMIN";
  email: string;
  name: string;
  authUserId: string;
};

export const DEV_MOCK_ADMIN_USER: DevAuthUser = {
  id: "dev-admin-id",
  role: "ADMIN",
  email: "admin@example.com",
  name: "Dev Admin",
  authUserId: "dev-auth-admin",
};

export const DEV_MOCK_EMPLOYEE_USER: DevAuthUser = {
  id: "dev-user-id",
  role: "USER",
  email: "employee@example.com",
  name: "Dev Employee",
  authUserId: "dev-auth-user",
};
