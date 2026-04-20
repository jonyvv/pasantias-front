import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';

interface ProductConfirmDialogData {
  title: string;
  message: string;
}

@Component({
  selector: 'app-product-confirm-dialog',
  templateUrl: './product-confirm-dialog.component.html',
  styleUrls: ['./product-confirm-dialog.component.css']
})
export class ProductConfirmDialogComponent {
  constructor(@Inject(MAT_DIALOG_DATA) public data: ProductConfirmDialogData) {}
}
