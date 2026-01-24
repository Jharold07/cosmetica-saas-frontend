import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { ActiveStoreService } from '../store/active-store.service';
import { Observable } from 'rxjs';

export interface DashboardSummary {
  month_sales: number;        // ajusta si tu backend usa otro nombre
  month_purchases?: number;   // opcional
  total_products: number;
  low_stock_count: number;
}

export interface SalesSeriesPoint {
  label: string;   // ej: "2026-01-19" o "10:00"
  total: number;
}

export interface TopProduct {
  product_id: number;
  name: string;
  qty: number;
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private base = environment.apiBaseUrl;

  constructor(
    private http: HttpClient,
    private activeStore: ActiveStoreService
  ) {}

  private paramsWithStore(extra?: Record<string, any>): HttpParams {
    let params = new HttpParams();

    const storeId = this.activeStore.activeStoreId();
    if (storeId) params = params.set('store_id', storeId);

    if (extra) {
      for (const [k, v] of Object.entries(extra)) {
        if (v !== undefined && v !== null && v !== '') {
          params = params.set(k, String(v));
        }
      }
    }
    return params;
  }

  summary(lowStockThreshold = 5): Observable<any> {
    const params = this.paramsWithStore({ low_stock_threshold: lowStockThreshold });
    return this.http.get(`${this.base}/dashboard/summary`, { params });
  }

  salesSeries(period: 'day' | 'week' | 'month' | 'hour' = 'day'): Observable<any> {
    const params = this.paramsWithStore({ period });
    return this.http.get(`${this.base}/dashboard/sales-series`, { params });
  }

  topProducts(limit = 5): Observable<any> {
    const params = this.paramsWithStore({ limit });
    return this.http.get(`${this.base}/dashboard/top-products`, { params });
  }
}
