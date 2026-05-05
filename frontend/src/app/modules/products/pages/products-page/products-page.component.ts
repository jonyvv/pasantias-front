import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Sort } from '@angular/material/sort';
import { debounceTime, distinctUntilChanged } from 'rxjs';

import { Product, ProductFilters, PRODUCT_CATEGORIES } from 'src/app/core/models/product';
import { ProductsService } from 'src/app/core/services/products.service';
import { ProductConfirmDialogComponent } from '../../components/product-confirm-dialog/product-confirm-dialog.component';
import { ProductFormDialogComponent } from '../../components/product-form-dialog/product-form-dialog.component';

@Component({
  selector: 'app-products-page',
  templateUrl: './products-page.component.html',
  styleUrls: ['./products-page.component.css']
})
export class ProductsPageComponent implements OnInit {
  readonly categories = PRODUCT_CATEGORIES;
  @ViewChild(MatPaginator) paginator?: MatPaginator;

  displayedColumns = ['name', 'category', 'price', 'stock', 'actions'];
  products: Product[] = [];
  loading = false;
  totalResults = 0;
  pageSize = 10;
  pageIndex = 0;
  activeSort = 'name';
  activeDirection: 'asc' | 'desc' = 'asc';

  filterForm = this.fb.group({
    name: [''],
    category: ['']
  });

  constructor(
    private fb: FormBuilder,
    private productsService: ProductsService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.filterForm.controls.name.valueChanges.pipe(
      debounceTime(400),
      distinctUntilChanged()
    ).subscribe(() => this.resetAndReload());

    this.filterForm.controls.category.valueChanges.pipe(
      distinctUntilChanged()
    ).subscribe(() => this.resetAndReload());

    this.loadProducts();
  }

  loadProducts(): void {
    this.loading = true;

    this.productsService.getProducts(this.buildFilters()).subscribe({
      next: (response) => {
        this.products = response.results;
        this.totalResults = response.totalResults;
        this.loading = false;
      },
      error: (error: HttpErrorResponse) => {
        this.products = [];
        this.totalResults = 0;
        this.loading = false;
        this.snackBar.open(error?.error?.message || 'No se pudo cargar la lista de productos', 'Cerrar', {
          duration: 4000
        });
      }
    });
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadProducts();
  }

  onSortChange(event: Sort): void {
    this.activeSort = event.active || 'name';
    this.activeDirection = (event.direction || 'asc') as 'asc' | 'desc';
    this.resetAndReload();
  }

  openCreateDialog(): void {
    this.dialog.open(ProductFormDialogComponent, {
      width: '600px',
      data: { mode: 'create' }
    }).afterClosed().subscribe((saved) => {
      if (saved) {
        this.loadProducts();
      }
    });
  }

  openEditDialog(product: Product): void {
    this.dialog.open(ProductFormDialogComponent, {
      width: '600px',
      data: { mode: 'edit', product }
    }).afterClosed().subscribe((saved) => {
      if (saved) {
        this.loadProducts();
      }
    });
  }

  confirmDelete(product: Product): void {
    this.dialog.open(ProductConfirmDialogComponent, {
      width: '420px',
      data: {
        title: 'Eliminar producto',
        message: `Estas seguro que deseas eliminar el producto ${product.name}?`
      }
    }).afterClosed().subscribe((confirmed) => {
      if (!confirmed) {
        return;
      }

      this.productsService.deleteProduct(product.id).subscribe({
        next: () => {
          this.snackBar.open('Producto eliminado correctamente', 'Cerrar', { duration: 3000 });

          if (this.products.length === 1 && this.pageIndex > 0) {
            this.pageIndex -= 1;
          }

          this.loadProducts();
        },
        error: (error: HttpErrorResponse) => {
          this.snackBar.open(error?.error?.message || 'No se pudo eliminar el producto', 'Cerrar', {
            duration: 4000
          });
        }
      });
    });
  }

  private resetAndReload(): void {
    this.pageIndex = 0;
    if (this.paginator) {
      this.paginator.firstPage();
    }
    this.loadProducts();
  }

  private buildFilters(): ProductFilters {
    const { name, category } = this.filterForm.getRawValue();

    return {
      page: this.pageIndex + 1,
      limit: this.pageSize,
      sortBy: `${this.activeSort}:${this.activeDirection}`,
      name: name?.trim() || '',
      category: category || ''
    };
  }
}
