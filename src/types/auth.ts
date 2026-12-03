export interface UserSession {
  id: string;
  name: string;
  email: string;
  location?: string;
  bio?: string;
  profileImage?: string;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  user?: UserSession;
}
