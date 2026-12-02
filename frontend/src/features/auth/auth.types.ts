export interface AuthUser {
  id: string;
  name: string;
  email: string;
  isPro?: boolean;
}

export interface AuthSession {
  user: AuthUser;
  accessToken: string;
}

export interface AuthResponse {
  success: boolean;
  data: AuthSession;
}
