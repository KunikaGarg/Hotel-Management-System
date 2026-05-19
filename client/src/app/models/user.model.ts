export interface User {
  id?: string;
  name: string;
  email: string;
  password?: string;
  role: 'guest' | 'staff' | 'manager' | 'admin';
  phone?: string;
  gender?: string;
  proofDetail?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    country?: string;
  };
  isActive?: boolean;
  createdAt?: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
  phone?: string;
  gender?: string;
  proofDetail?: string;
}

export interface AuthResponse {
  success: boolean;
  token: string;
  user: AuthUser;
}

// Made with Bob
