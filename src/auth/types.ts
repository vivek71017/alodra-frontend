export type AuthMethod = "google" | "email" | "phone";

export interface ProfileResponse {
  id: string;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  phone: string | null;
  role: "CUSTOMER" | "ADMIN";
  enabled: boolean;
  emailVerified: boolean;
  googleLinked: boolean;
  createdAt: string;
}