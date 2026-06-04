export type UserRole = "Admin" | "OperationalManager" | "Receptionist" | "Doctor";

export interface AuthUser {
  token: string;
  userId: string | number;
  userCode?: string;
  role: UserRole;
  fullName: string;
  email?: string;
  doctorId?: string | number | null;
  expiresAt?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export type LoginResponse = AuthUser;
