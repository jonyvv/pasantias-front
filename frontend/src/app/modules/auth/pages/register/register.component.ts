import { HttpErrorResponse } from '@angular/common/http';
import { Component } from '@angular/core';
import { AbstractControl, FormBuilder, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';

import { RegisterRequest } from 'src/app/core/models/user';
import { AuthService } from 'src/app/core/services/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  loading = false;

  registerForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', [Validators.required]]
  }, {
    validators: [passwordMatchValidator('password', 'confirmPassword')]
  });

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    const { confirmPassword, ...payload } = this.registerForm.getRawValue();

    this.loading = true;

    this.authService.register(payload as RegisterRequest).subscribe({
      next: (response) => {
        this.loading = false;
        this.snackBar.open('Registro exitoso', 'Cerrar', { duration: 3000 });
        this.router.navigate([response.user.role === 'admin' ? '/users' : '/profile']);
      },
      error: (error: HttpErrorResponse) => {
        this.loading = false;
        const message = error?.error?.message || 'No se pudo completar el registro';
        this.snackBar.open(message, 'Cerrar', { duration: 4000 });
      }
    });
  }

  get passwordsDoNotMatch(): boolean {
    const confirmPasswordControl = this.registerForm.controls.confirmPassword;

    return confirmPasswordControl.touched && confirmPasswordControl.hasError('passwordMismatch');
  }

}

function passwordMatchValidator(passwordKey: string, confirmPasswordKey: string): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const password = control.get(passwordKey)?.value;
    const confirmPassword = control.get(confirmPasswordKey)?.value;

    if (!confirmPassword) {
      clearPasswordMismatchError(control.get(confirmPasswordKey));
      return null;
    }

    if (password !== confirmPassword) {
      control.get(confirmPasswordKey)?.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    }

    clearPasswordMismatchError(control.get(confirmPasswordKey));
    return null;
  };
}

function clearPasswordMismatchError(control: AbstractControl | null): void {
  if (!control?.errors?.['passwordMismatch']) {
    return;
  }

  const { passwordMismatch, ...rest } = control.errors;
  control.setErrors(Object.keys(rest).length ? rest : null);
}
