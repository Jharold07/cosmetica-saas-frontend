import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';

@Component({
  standalone: true,
  imports: [MatCardModule],
  template: `
    <div style="padding:16px;">
      <mat-card>
        <mat-card-title>Dashboard</mat-card-title>
        <p>OK: auth + interceptor + guards. Siguiente: summary + charts.</p>
      </mat-card>
    </div>
  `,
})
export class DashboardComponent {}
