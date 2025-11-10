
export interface User {
    username: string;
  }
  
  export interface AuthState {
    isAuthenticated: boolean;
    user: User | null;
    token: string | null;
    loading: boolean;
    error: string | null;
  }
  
  export interface AuthContextType extends AuthState {
    login: (username: string, password: string) => Promise<void>;
    register: (username: string, password: string) => Promise<void>;
    logout: () => void;
  }
  
  export interface ApiResponse {
    msg?: string;
    access_token?: string;
    token_type?: string;
    user?: string;
    error?: string;
  }