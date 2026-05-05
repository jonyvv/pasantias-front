import { HttpErrorResponse } from '@angular/common/http';
import { Component, Inject } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

import { Product, PRODUCT_CATEGORIES, UpsertProductRequest } from 'src/app/core/models/product';
import { ProductsService } from 'src/app/core/services/products.service';

interface ProductFormDialogData {
  mode: 'create' | 'edit';
  product?: Product;
}

@Component({
  selector: 'app-product-form-dialog',
  templateUrl: './product-form-dialog.component.html',
  styleUrls: ['./product-form-dialog.component.css']
})
export class ProductFormDialogComponent {
  readonly categories = PRODUCT_CATEGORIES;
  selectedImage: File | null = null;
  loading = false;

  productForm = this.fb.group({
    name: [this.data.product?.name || '', [Validators.required]],
    description: [this.data.product?.description || '', [Validators.required]],
    price: [this.data.product?.price ?? null, [Validators.required, Validators.min(0)]],
    category: [this.data.product?.category || '', [Validators.required]],
    stock: [this.data.product?.stock ?? 0, [Validators.required, Validators.min(0)]]
  });

  constructor(
    private fb: FormBuilder,
    private productsService: ProductsService,
    private snackBar: MatSnackBar,
    private dialogRef: MatDialogRef<ProductFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ProductFormDialogData
  ) {}

  get title(): string {
    return this.data.mode === 'create' ? 'Crear producto' : 'Editar producto';
  }

  onSubmit(): void {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }

    const payload = this.buildPayload();
    this.loading = true;

    const request$ = this.data.mode === 'create'
      ? this.productsService.createProduct(payload)
      : this.productsService.updateProduct(this.data.product!.id, payload);

    request$.subscribe({
      next: () => {
        this.loading = false;
        this.snackBar.open(
          this.data.mode === 'create' ? 'Producto creado correctamente' : 'Producto actualizado correctamente',
          'Cerrar',
          { duration: 3000 }
        );
        this.dialogRef.close(true);
      },
      error: (error: HttpErrorResponse) => {
        this.loading = false;
        this.snackBar.open(error?.error?.message || 'No se pudo guardar el producto', 'Cerrar', {
          duration: 4000
        });
      }
    });
  }

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.selectedImage = input.files?.[0] || null;
  }

  private buildPayload(): UpsertProductRequest {
    const rawValue = this.productForm.getRawValue();

    return {
      name: rawValue.name || '',
      description: rawValue.description || '',
      price: Number(rawValue.price),
      category: (rawValue.category || 'tecnologia') as UpsertProductRequest['category'],
      stock: Number(rawValue.stock),
      ...(this.data.product?.imageUrl ? { imageUrl: this.data.product.imageUrl } : {}),
      image: this.selectedImage
    };
  }
}
