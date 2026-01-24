import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardService } from '../../core/services/dashboard.service';

import { MatCardModule } from '@angular/material/card';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';

import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartType } from 'chart.js';
import { Subject, forkJoin } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonToggleModule,
    MatProgressSpinnerModule,
    MatTableModule,
    BaseChartDirective
  ],
  template: `
  <div style="display:grid; gap:12px;">

    <!-- Top cards (responsive) -->
    <div style="display:grid; gap:12px; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));">
      <mat-card>
        <mat-card-title>Ventas hoy</mat-card-title>
        <div style="font-size:24px;font-weight:700;">
          {{ summary?.sales_today ?? '-' }}
        </div>
      </mat-card>

      <mat-card>
        <mat-card-title>Ventas del mes</mat-card-title>
        <div style="font-size:24px;font-weight:700;">
          {{ summary?.sales_month ?? '-' }}
        </div>
      </mat-card>

      <mat-card>
        <mat-card-title>Total productos</mat-card-title>
        <div style="font-size:24px;font-weight:700;">
          {{ summary?.products_total ?? '-' }}
        </div>
      </mat-card>

      <mat-card>
        <mat-card-title>Unidades en stock</mat-card-title>
        <div style="font-size:24px;font-weight:700;">
          {{ summary?.stock_total_units ?? '-' }}
        </div>
      </mat-card>

      <mat-card>
        <mat-card-title>Stock bajo</mat-card-title>
        <div style="font-size:24px;font-weight:700;">
          {{ summary?.low_stock_count ?? '-' }}
        </div>
      </mat-card>
    </div>

    <!-- Chart -->
    <mat-card>
      <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap;">
        <mat-card-title>Serie de ventas</mat-card-title>

        <mat-button-toggle-group [value]="period" (change)="onPeriodChange($event.value)">
          <mat-button-toggle value="day">Día</mat-button-toggle>
          <mat-button-toggle value="week">Semana</mat-button-toggle>
          <mat-button-toggle value="month">Mes</mat-button-toggle>
          <mat-button-toggle value="hour">Hora</mat-button-toggle>
        </mat-button-toggle-group>
      </div>

      <div style="height:320px; margin-top:12px;" *ngIf="!loading; else loadingTpl">
        <canvas
          baseChart
          [type]="chartType"
          [data]="chartData"
          [options]="chartOptions">
        </canvas>
      </div>

      <ng-template #loadingTpl>
        <div style="display:flex; align-items:center; justify-content:center; padding:28px;">
          <mat-spinner diameter="36"></mat-spinner>
        </div>
      </ng-template>
    </mat-card>

    <!-- Top products -->
    <mat-card>
      <mat-card-title>Top productos vendidos</mat-card-title>

      <table mat-table [dataSource]="topProducts" class="mat-elevation-z0" style="width:100%; margin-top:12px;">
        <ng-container matColumnDef="name">
          <th mat-header-cell *matHeaderCellDef>Producto</th>
          <td mat-cell *matCellDef="let row">{{ row.name }}</td>
        </ng-container>

        <ng-container matColumnDef="quantity">
          <th mat-header-cell *matHeaderCellDef>Cantidad</th>
          <td mat-cell *matCellDef="let row">{{ row.quantity }}</td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
      </table>
    </mat-card>

  </div>
  `,
})
export class DashboardComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  loading = true;

  summary: any = null;
  topProducts: any[] = [];
  displayedColumns = ['name', 'quantity'];

  period: 'day' | 'week' | 'month' | 'hour' = 'day';

  chartType: ChartType = 'line';
  chartData: ChartConfiguration['data'] = {
    labels: [],
    datasets: [{ data: [], label: 'Ventas' }],
  };

  chartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
  };

  constructor(private dashboard: DashboardService) {}

  ngOnInit(): void {
    this.loadAll();
  }

  onPeriodChange(p: 'day' | 'week' | 'month' | 'hour') {
    this.period = p;
    this.loadSeriesOnly();
  }

  loadAll() {
    this.loading = true;

    forkJoin({
      summary: this.dashboard.summary(5),
      series: this.dashboard.salesSeries(this.period),
      top: this.dashboard.topProducts(5),
    })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: ({ summary, series, top }) => {
          this.summary = summary;
          this.topProducts = Array.isArray(top) ? top : (top?.items ?? []);

          const points = Array.isArray(series) ? series : (series?.points ?? series?.data ?? []);
          const labels = points.map((p: any) => p.label ?? '');
          const values = points.map((p: any) => Number(p.total ?? 0));

          this.chartData = {
            labels,
            datasets: [{ data: values, label: 'Ventas' }],
          };
        },
        error: (err) => {
          console.error('Dashboard error', err);
        },
        complete: () => (this.loading = false),
      });
  }

  loadSeriesOnly() {
    this.loading = true;
    this.dashboard.salesSeries(this.period)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (series) => {
          const points = Array.isArray(series) ? series : (series?.points ?? series?.data ?? []);
          const labels = points.map((p: any) => p.label ?? '');
          const values = points.map((p: any) => Number(p.total ?? 0));
          this.chartData = {
            labels,
            datasets: [{ data: values, label: 'Ventas' }],
          };
        },
        error: (err) => console.error(err),
        complete: () => (this.loading = false),
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
