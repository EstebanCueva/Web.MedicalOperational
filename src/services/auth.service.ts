import { API_ENDPOINTS } from "@/constants/api-endpoints";
import { unwrapItem } from "@/lib/api-utils";
import type { AuthUser, LoginRequest, LoginResponse } from "@/types/auth";
import { api } from "./api";

export const authService = {
  async login(request: LoginRequest): Promise<LoginResponse> {
    const { data } = await api.post<LoginResponse>(API_ENDPOINTS.auth.login, request);
    return unwrapItem<LoginResponse>(data);
  },
  async me(token?: string): Promise<AuthUser> {
    const { data } = await api.get<AuthUser>(API_ENDPOINTS.auth.me, token ? {
      headers: { Authorization: `Bearer ${token}` }
    } : undefined);
    return unwrapItem<AuthUser>(data);
  }
};
