import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { HttpErrorResponse } from '@angular/common/http';

import { AuthService } from 'src/app/core/services/auth.service';
import { LoginRequest } from 'src/app/core/models/user';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  loading = false;

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]]
  });

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loading = true;

    this.authService.login(this.loginForm.getRawValue() as LoginRequest).subscribe({
      next: (response) => {
        this.loading = false;
        this.snackBar.open('Login exitoso', 'Cerrar', { duration: 3000 });
        this.router.navigate([response.user.role === 'admin' ? '/users' : '/profile']);
      },
      error: (error: HttpErrorResponse) => {
        this.loading = false;
        const message = error?.error?.message || 'No se pudo iniciar sesion';
        this.snackBar.open(message, 'Cerrar', { duration: 3000 });
      }
    });
  }
}

