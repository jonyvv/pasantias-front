import { HttpErrorResponse } from '@angular/common/http';
import { Component, Inject } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

import { UpsertUserRequest, User } from 'src/app/core/models/user';
import { UsersService } from 'src/app/core/services/users.service';

interface UserFormDialogData {
  mode: 'create' | 'edit';
  user?: User;
}

@Component({
  selector: 'app-user-form-dialog',
  templateUrl: './user-form-dialog.component.html',
  styleUrls: ['./user-form-dialog.component.css']
})
export class UserFormDialogComponent {
  loading = false;

  userForm = this.fb.group({
    name: [this.data.user?.name || '', [Validators.required, Validators.minLength(3)]],
    email: [this.data.user?.email || '', [Validators.required, Validators.email]],
    role: [this.data.user?.role || 'user', [Validators.required]],
    isEmailVerified: [this.data.user?.isEmailVerified || false],
    password: ['', this.data.mode === 'create' ? [Validators.required, Validators.minLength(8)] : [Validators.minLength(8)]]
  });

  constructor(
    private fb: FormBuilder,
    private usersService: UsersService,
    private snackBar: MatSnackBar,
    private dialogRef: MatDialogRef<UserFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: UserFormDialogData
  ) {}

  get title(): string {
    return this.data.mode === 'create' ? 'Crear usuario' : 'Editar usuario';
  }

  onSubmit(): void {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    const payload = this.buildPayload();
    this.loading = true;

    const request$ = this.data.mode === 'create'
      ? this.usersService.createUser(payload)
      : this.usersService.updateUser(this.data.user!.id, payload);

    request$.subscribe({
      next: () => {
        this.loading = false;
        this.snackBar.open(
          this.data.mode === 'create' ? 'Usuario creado correctamente' : 'Usuario actualizado correctamente',
          'Cerrar',
          { duration: 3000 }
        );
        this.dialogRef.close(true);
      },
      error: (error: HttpErrorResponse) => {
        this.loading = false;
        this.snackBar.open(error?.error?.message || 'No se pudo guardar el usuario', 'Cerrar', {
          duration: 4000
        });
      }
    });
  }

  private buildPayload(): UpsertUserRequest {
    const rawValue = this.userForm.getRawValue();

    return {
      name: rawValue.name || '',
      email: rawValue.email || '',
      ...(this.data.mode === 'create' ? { role: (rawValue.role || 'user') as User['role'] } : {}),
      ...(rawValue.password ? { password: rawValue.password } : {})
    };
  }
}
