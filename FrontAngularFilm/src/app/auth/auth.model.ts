export interface User {
  _id: string;
  username: string;
  role: number;
  name?: string;
  firstname?: string;
  email?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Credentials {
  username: string;
  password: string;
}

export interface RegisterRequest extends Credentials {
  name: string;
  firstname: string;
  email: string;
}
