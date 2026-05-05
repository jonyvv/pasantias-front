export interface UserPurchaseItem {
  productId: string;
  productName: string;
  category: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  imageUrl?: string;
}

export interface UserPurchase {
  items: UserPurchaseItem[];
  totalAmount: number;
  purchasedAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  isEmailVerified: boolean;
  purchaseHistory: UserPurchase[];
  createdAt?: string;
  updatedAt?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface AuthTokens {
  access: {
    token: string;
    expires: string;
  };
  refresh: {
    token: string;
    expires: string;
  };
}

export interface AuthResponse {
  user: User;
  tokens: AuthTokens;
}

export interface UsersResponse {
  results: User[];
  page: number;
  limit: number;
  totalPages: number;
  totalResults: number;
}

export interface UserFilters {
  page: number;
  limit: number;
  sortBy?: string;
  name?: string;
  role?: User['role'] | '';
}

export interface UpsertUserRequest {
  name: string;
  email: string;
  role?: User['role'];
  isEmailVerified?: boolean;
  password?: string;
}

export interface UpdateProfileRequest {
  name: string;
  email: string;
  password?: string;
}

export interface ChangePasswordRequest {
  newPassword: string;
}
