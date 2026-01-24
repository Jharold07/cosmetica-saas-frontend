import { Injectable, signal, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

const STORE_KEY = 'active_store_id';

@Injectable({ providedIn: 'root' })
export class ActiveStoreService {
  private platformId = inject(PLATFORM_ID);

  activeStoreId = signal<number | null>(this.load());

  setStore(id: number | null) {
    this.activeStoreId.set(id);

    if (!isPlatformBrowser(this.platformId)) return;

    if (id === null) localStorage.removeItem(STORE_KEY);
    else localStorage.setItem(STORE_KEY, String(id));
  }

  private load(): number | null {
    if (!isPlatformBrowser(this.platformId)) return null;

    const v = localStorage.getItem(STORE_KEY);
    return v ? Number(v) : null;
  }
}
