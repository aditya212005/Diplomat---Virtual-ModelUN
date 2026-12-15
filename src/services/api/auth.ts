import { apiRequest } from "./client";

export interface UserResponse {
  id: string;
  full_name: string;
  email: string;
  role: "organiser" | "moderator" | "delegate";
}

export interface RegisterPayload {
  full_name: string;
  email: string;
  password: string;
  role: "organiser" | "delegate";
}

export function registerUser(payload: RegisterPayload) {
  return apiRequest<UserResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function loginUser(email: string, password: string) {
  return apiRequest<UserResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function logoutUser() {
  return apiRequest<{ message: string }>("/api/auth/logout", { method: "POST" });
}

export function getCurrentUser() {
  return apiRequest<UserResponse>("/api/auth/me");
}
