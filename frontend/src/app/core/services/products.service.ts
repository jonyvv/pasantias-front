import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';

import { environment } from 'src/environments/environment';
import { Product, ProductFilters, ProductsResponse, UpsertProductRequest } from '../models/product';

@Injectable({
  providedIn: 'root'
})
export class ProductsService {
  private readonly baseUrl = `${environment.apiUrl}/products`;

  constructor(private http: HttpClient) {}

  getProducts(filters: ProductFilters): Observable<ProductsResponse> {
    let params = new HttpParams()
      .set('page', `${filters.page}`)
      .set('limit', `${filters.limit}`);

    if (filters.sortBy) {
      params = params.set('sortBy', filters.sortBy);
    }

    if (filters.name) {
      params = params.set('name', filters.name);
    }

    if (filters.category) {
      params = params.set('category', filters.category);
    }

    return this.http.get<ProductsResponse>(this.baseUrl, { params }).pipe(
      map((response) => ({
        ...response,
        results: response.results.map((product) => this.normalizeProduct(product))
      }))
    );
  }

  createProduct(payload: UpsertProductRequest): Observable<Product> {
    return this.http.post<Product>(this.baseUrl, this.toFormData(payload)).pipe(
      map((product) => this.normalizeProduct(product))
    );
  }

  updateProduct(productId: string, payload: UpsertProductRequest): Observable<Product> {
    return this.http.patch<Product>(`${this.baseUrl}/${productId}`, this.toFormData(payload)).pipe(
      map((product) => this.normalizeProduct(product))
    );
  }

  deleteProduct(productId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${productId}`);
  }

  checkout(items: { productId: string; quantity: number }[]): Observable<{ products: Product[] }> {
    return this.http.post<{ products: Product[] }>(`${this.baseUrl}/checkout`, { items }).pipe(
      map((response) => ({
        products: response.products.map((product) => this.normalizeProduct(product))
      }))
    );
  }

  private normalizeProduct(product: Product & { _id?: string }): Product {
    return {
      ...product,
      id: product.id || product._id || ''
    };
  }

  private toFormData(payload: UpsertProductRequest): FormData {
    const formData = new FormData();
    formData.append('name', payload.name);
    formData.append('description', payload.description);
    formData.append('price', `${payload.price}`);
    formData.append('category', payload.category);
    formData.append('stock', `${payload.stock}`);

    if (payload.image) {
      formData.append('image', payload.image);
    }

    return formData;
  }
}
