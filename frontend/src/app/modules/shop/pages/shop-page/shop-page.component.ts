import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { debounceTime, distinctUntilChanged } from 'rxjs';

import { Product, PRODUCT_CATEGORIES } from 'src/app/core/models/product';
import { AuthService } from 'src/app/core/services/auth.service';
import { ProductsService } from 'src/app/core/services/products.service';
import { UsersService } from 'src/app/core/services/users.service';
import { environment } from 'src/environments/environment';

interface CartItem {
  product: Product;
  quantity: number;
}

@Component({
  selector: 'app-shop-page',
  templateUrl: './shop-page.component.html',
  styleUrls: ['./shop-page.component.css']
})
export class ShopPageComponent implements OnInit {
  readonly categories = PRODUCT_CATEGORIES;
  products: Product[] = [];
  cart: CartItem[] = [];
  loading = false;
  checkingOut = false;

  filterForm = this.fb.group({
    search: [''],
    category: ['']
  });

  constructor(
    private fb: FormBuilder,
    private productsService: ProductsService,
    private usersService: UsersService,
    private authService: AuthService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.filterForm.controls.search.valueChanges.pipe(
      debounceTime(350),
      distinctUntilChanged()
    ).subscribe(() => this.loadProducts());

    this.filterForm.controls.category.valueChanges.subscribe(() => this.loadProducts());

    this.loadProducts();
  }

  loadProducts(): void {
    this.loading = true;
    const search = this.filterForm.controls.search.value?.trim() || '';
    const category = this.filterForm.controls.category.value || '';

    this.productsService.getProducts({
      page: 1,
      limit: 24,
      sortBy: 'name:asc',
      name: search,
      category
    }).subscribe({
      next: (response) => {
        this.products = response.results;
        this.syncCartWithStock();
        this.loading = false;
      },
      error: (error: HttpErrorResponse) => {
        this.products = [];
        this.loading = false;
        this.snackBar.open(error?.error?.message || 'No se pudo cargar la tienda', 'Cerrar', { duration: 4000 });
      }
    });
  }

  addToCart(product: Product): void {
    if (product.stock <= 0) {
      return;
    }

    const item = this.cart.find((cartItem) => cartItem.product.id === product.id);

    if (item) {
      if (item.quantity < product.stock) {
        item.quantity += 1;
      }
      return;
    }

    this.cart.push({ product, quantity: 1 });
  }

  decrease(item: CartItem): void {
    if (item.quantity === 1) {
      this.removeFromCart(item.product.id);
      return;
    }

    item.quantity -= 1;
  }

  removeFromCart(productId: string): void {
    this.cart = this.cart.filter((item) => item.product.id !== productId);
  }

  checkout(): void {
    if (!this.cart.length) {
      return;
    }

    this.checkingOut = true;
    const items = this.cart.map((item) => ({
      productId: item.product.id,
      quantity: item.quantity
    }));

    this.productsService.checkout(items).subscribe({
      next: () => {
        this.checkingOut = false;
        this.cart = [];
        this.snackBar.open('Compra registrada correctamente', 'Cerrar', { duration: 3000 });
        this.refreshCurrentUser();
        this.loadProducts();
      },
      error: (error: HttpErrorResponse) => {
        this.checkingOut = false;
        this.snackBar.open(error?.error?.message || 'No se pudo completar la compra', 'Cerrar', { duration: 4000 });
        this.loadProducts();
      }
    });
  }

  imageUrl(product: Product): string {
    if (!product.imageUrl) {
      return '';
    }

    if (product.imageUrl.startsWith('http')) {
      return product.imageUrl;
    }

    return `${environment.apiUrl.replace('/v1', '')}${product.imageUrl}`;
  }

  get cartTotal(): number {
    return this.cart.reduce((total, item) => total + item.product.price * item.quantity, 0);
  }

  get cartCount(): number {
    return this.cart.reduce((total, item) => total + item.quantity, 0);
  }

  private syncCartWithStock(): void {
    this.cart = this.cart
      .map((item) => {
        const product = this.products.find((currentProduct) => currentProduct.id === item.product.id);
        if (!product) {
          return null;
        }

        return {
          product,
          quantity: Math.min(item.quantity, product.stock)
        };
      })
      .filter((item): item is CartItem => !!item && item.quantity > 0);
  }

  private refreshCurrentUser(): void {
    const currentUser = this.authService.getCurrentUser();

    if (!currentUser) {
      return;
    }

    this.usersService.getUser(currentUser.id).subscribe({
      next: (user) => this.authService.updateCurrentUser(user),
      error: () => undefined
    });
  }
}
