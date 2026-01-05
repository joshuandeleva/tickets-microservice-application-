export interface RegisterResponse {
  message: string;
  userId: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface LoginResponse {
  access_token: string;
  user: UserProfile;
}
