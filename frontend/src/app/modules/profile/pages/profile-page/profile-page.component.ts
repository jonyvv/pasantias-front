import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';

import { User, UserPurchase } from 'src/app/core/models/user';
import { AuthService } from 'src/app/core/services/auth.service';
import { UsersService } from 'src/app/core/services/users.service';

@Component({
  selector: 'app-profile-page',
  templateUrl: './profile-page.component.html',
  styleUrls: ['./profile-page.component.css']
})
export class ProfilePageComponent implements OnInit {
  user: User | null = null;
  contactLoading = false;
  passwordLoading = false;

  contactForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]]
  });

  passwordForm = this.fb.group({
    newPassword: ['', [Validators.required, Validators.minLength(8)]]
  });

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private usersService: UsersService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();

    if (!user) {
      return;
    }

    this.user = user;
    this.contactForm.patchValue({
      name: user.name,
      email: user.email
    });

    this.refreshProfile();
  }

  updateContact(): void {
    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      return;
    }

    const user = this.authService.getCurrentUser();
    if (!user) {
      return;
    }

    this.contactLoading = true;

    this.usersService.updateProfile(user.id, this.contactForm.getRawValue() as { name: string; email: string }).subscribe({
      next: (updatedUser) => {
        this.contactLoading = false;
        this.user = updatedUser;
        this.authService.updateCurrentUser(updatedUser);
        this.snackBar.open('Perfil actualizado correctamente', 'Cerrar', { duration: 3000 });
      },
      error: (error: HttpErrorResponse) => {
        this.contactLoading = false;
        this.snackBar.open(error?.error?.message || 'No se pudo actualizar el perfil', 'Cerrar', {
          duration: 4000
        });
      }
    });
  }

  updatePassword(): void {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    const user = this.authService.getCurrentUser();
    if (!user) {
      return;
    }

    this.passwordLoading = true;

    this.usersService.changePassword(user.id, this.passwordForm.getRawValue() as { newPassword: string }).subscribe({
      next: () => {
        this.passwordLoading = false;
        this.passwordForm.reset();
        this.refreshProfile();
        this.snackBar.open('Contrasena actualizada correctamente', 'Cerrar', { duration: 3000 });
      },
      error: (error: HttpErrorResponse) => {
        this.passwordLoading = false;
        this.snackBar.open(error?.error?.message || 'No se pudo actualizar la contrasena', 'Cerrar', {
          duration: 4000
        });
      }
    });
  }

  get purchaseHistory(): UserPurchase[] {
    return this.user?.purchaseHistory || [];
  }

  private refreshProfile(): void {
    const currentUser = this.authService.getCurrentUser();

    if (!currentUser) {
      return;
    }

    this.usersService.getUser(currentUser.id).subscribe({
      next: (user) => {
        this.user = user;
        this.authService.updateCurrentUser(user);
      },
      error: () => undefined
    });
  }
}
