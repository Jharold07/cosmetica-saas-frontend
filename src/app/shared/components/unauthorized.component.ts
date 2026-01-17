import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [MatCardModule, RouterLink],
  template: `
    <div style="padding:16px;display:flex;justify-content:center;">
      <mat-card style="max-width:520px;width:100%;">
        <mat-card-title>Acceso no autorizado</mat-card-title>
        <p>No tienes permisos para ingresar a esta sección.</p>
        <a routerLink="/dashboard">Volver al dashboard</a>
      </mat-card>
    </div>
  `,
})
export class UnauthorizedComponent {}
