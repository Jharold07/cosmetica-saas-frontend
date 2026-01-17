export type Role = 'ADMIN' | 'VENDEDOR' | 'ALMACEN' | 'SUPER_ADMIN';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string; // "bearer"
}

export interface MeResponse {
  id: number;
  email: string;
  full_name?: string | null;
  role: Role;
  tenant_id?: number | null;
  store_id?: number | null;
}
