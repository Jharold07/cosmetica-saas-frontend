import { Component } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { NgIf } from '@angular/common';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

@Component({
  standalone: true,
  selector: 'app-login',
  imports: [
    NgIf,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
  ],
  template: `
  <div style="height:100vh;display:flex;align-items:center;justify-content:center;padding:16px;">
    <mat-card style="width:420px; max-width: 100%;">
      <mat-card-title>Iniciar sesión</mat-card-title>

      <form [formGroup]="form" (ngSubmit)="onSubmit()"
        style="display:flex;flex-direction:column;gap:12px;margin-top:16px;">

        <mat-form-field appearance="outline">
          <mat-label>Email</mat-label>
          <input matInput formControlName="email" autocomplete="username" />
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Password</mat-label>
          <input matInput type="password" formControlName="password" autocomplete="current-password" />
        </mat-form-field>

        <button mat-raised-button color="primary" [disabled]="form.invalid || loading">
          {{ loading ? 'Ingresando...' : 'Ingresar' }}
        </button>

        <div *ngIf="error" style="color:#b00020;">{{ error }}</div>
      </form>
    </mat-card>
  </div>
  `,
})
export class LoginComponent {
  loading = false;
  error: string | null = null;

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router
  ) {}

  onSubmit(): void {
    if (this.form.invalid) return;

    this.loading = true;
    this.error = null;

    const payload = this.form.getRawValue() as { email: string; password: string };

    this.auth.login(payload).subscribe({
      next: () => {
        this.auth.fetchMe().subscribe({
          next: () => this.router.navigate(['/dashboard']),
          error: () => this.router.navigate(['/dashboard']),
        });
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.detail || 'Credenciales inválidas o error de servidor.';
      },
      complete: () => (this.loading = false),
    });
  }
}
