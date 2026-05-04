export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  imageUrl?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductsResponse {
  results: Product[];
  page: number;
  limit: number;
  totalPages: number;
  totalResults: number;
}

export interface ProductFilters {
  page: number;
  limit: number;
  sortBy?: string;
  name?: string;
  category?: string;
}

export interface UpsertProductRequest {
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  image?: File | null;
}
