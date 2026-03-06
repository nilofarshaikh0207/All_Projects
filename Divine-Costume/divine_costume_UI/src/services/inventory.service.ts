import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { catchError, tap, map } from 'rxjs/operators';
import { environment } from '../environments/environment';

export interface Category {
  id: number;
  categoryName: string;
  categoryDescription?: string;
}

export interface VariantDescription {
  id: number;
  category?: any; // CostumeCategory object
  variantDescription: string;
  style?: string;
  primaryColor?: string;
  secondaryColor?: string;
  tertiaryColor?: string;
}

export interface Size {
  id: number;
  variantId: number;
  size: string;
  availableCount: number;
}

export interface CostumeInventory {
  id: number;
  categoryId?: number;
  variantId?: number;
  categoryName: string;
  variantDescription: string;
  size: string;
  count: number;
  imageUrl: string;
  serialNumbers: string[];
  costPrice?: number;
  rentalPrice?: number;
  deposit?: number;
  newQuantityToAdd?: number;
}

export interface ToastMessage {
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  duration?: number;
}

@Injectable({
  providedIn: 'root'
})
export class InventoryService {
  private readonly API_BASE = `${environment.apiUrl}/api/costume-inventory`;
  private toastSubject = new BehaviorSubject<ToastMessage | null>(null);

  public toast$ = this.toastSubject.asObservable();

  constructor(private http: HttpClient) { }

  // API Methods with enhanced error handling
  getCategories(): Observable<Category[]> {
    console.log('🔍 Fetching categories from:', `${environment.apiUrl}/api/category`);
    return this.http.get<any>(`${environment.apiUrl}/api/category`).pipe(
      tap(response => {
        console.log('✅ Categories response:', response);
        console.log('📊 Response type:', typeof response);
        console.log('📋 Has data property:', 'data' in response);
      }),
      // Extract and transform data from MessageResponse wrapper
      map((response: any) => {
        // Transform MessageResponse<CategoryResponseDto[]> to Category[]
        if (response && response.data && Array.isArray(response.data)) {
          const categories = response.data.map((cat: any) => ({
            id: cat.id,
            categoryName: cat.categoryName,
            categoryDescription: cat.shortCode // Using shortCode as description
          }));
          console.log('✅ Transformed categories:', categories);
          return categories;
        }
        console.warn('⚠️ No data found in response, returning empty array');
        return [];
      }),
      catchError((error: HttpErrorResponse) => {
        console.error('❌ Categories API Error Details:', {
          status: error.status,
          statusText: error.statusText,
          url: error.url,
          message: error.message,
          error: error.error,
          headers: error.headers
        });

        // If status is 200 but treated as error, it might be a parsing issue
        if (error.status === 200) {
          console.warn('⚠️ Status 200 but treated as error - likely response format issue');
          console.log('📄 Raw response body:', error.error);
        }

        throw error;
      })
    );
  }

  getVariantsByCategory(categoryId: number): Observable<VariantDescription[]> {
    console.log('🔍 Fetching variants for category:', categoryId);
    return this.http.get<any>(`${environment.apiUrl}/api/variant/category/${categoryId}`).pipe(
      tap(response => console.log('✅ Variants response:', response)),
      map((response: any) => {
        if (response && response.data && Array.isArray(response.data)) {
          return response.data.map((v: any) => {
            const cv = v.costumeVariant;
            return {
              id: cv.id,
              variantDescription: cv.variantDescription,
              style: cv.style,
              primaryColor: cv.primaryColor,
              secondaryColor: cv.secondaryColor,
              tertiaryColor: cv.tertiaryColor,
              // Map other fields if necessary
              category: cv.category // Assuming category object is inside if returned
            };
          });
        }
        return [];
      }),
      catchError((error: HttpErrorResponse) => {
        console.error('❌ Variants API Error:', error);
        throw error;
      })
    );
  }

  getSizeCountsByVariant(variantId: number): Observable<{ [key: string]: number }> {
    console.log('🔍 Fetching sizes for variant:', variantId);
    return this.http.get<any>(`${environment.apiUrl}/api/costume/size-counts/variant/${variantId}`).pipe(
      tap(response => {
        console.log('✅ Sizes response:', response);
      }),
      map(response => response.data || {}),
      catchError((error: HttpErrorResponse) => {
        console.error('❌ Sizes API Error:', error);
        throw error;
      })
    );
  }

  saveCostumePart(partData: any): Observable<number> {
    return this.http.post<any>(`${environment.apiUrl}/api/costume/parts`, partData).pipe(
      map(res => res.data?.id || 0)
    );
  }

  updateInventoryCount(inventoryId: number, count: number): Observable<any> {
    // This endpoint likely needs implementation on backend or removal if not used
    return this.http.put(`${this.API_BASE}/inventory/${inventoryId}/count/${count}`, {});
  }

  getInventoryByCategory(categoryId: number): Observable<CostumeInventory[]> {
    return this.http.get<any>(`${environment.apiUrl}/api/costume/inventory/category/${categoryId}`).pipe(
      map(response => response.data || [])
    );
  }

  getInventoryByVariant(variantId: number): Observable<CostumeInventory[]> {
    return this.http.get<any>(`${environment.apiUrl}/api/costume/inventory/variant/${variantId}`).pipe(
      map(response => response.data || [])
    );
  }

  getInventoryByVariantAndSize(variantId: number, size: string): Observable<CostumeInventory[]> {
    return this.http.get<any>(`${environment.apiUrl}/api/costume/inventory/variant/${variantId}/size/${encodeURIComponent(size)}`).pipe(
      map(response => response.data || [])
    );
  }

  getSerialNumbersByVariantAndSize(variantId: number, size: string): Observable<string[]> {
    return this.http.get<any>(`${this.API_BASE}/serial-numbers/variant/${variantId}/size/${encodeURIComponent(size)}`).pipe(
      map(response => response.data || [])
    );
  }

  duplicateCostume(costumeId: number, additionalCount: number): Observable<number> {
    console.log('🔄 Duplicating costume ID:', costumeId, 'with count:', additionalCount);
    return this.http.post<number>(`${this.API_BASE}/duplicate/${costumeId}?count=${additionalCount}`, {}).pipe(
      tap(response => console.log('✅ Duplication response:', response)),
      catchError((error: HttpErrorResponse) => {
        console.error('❌ Duplication API Error:', error);
        throw error;
      })
    );
  }

  addCostumesBatch(itemRequestDto: any, count: number): Observable<number> {
    console.log('🔄 Adding costumes in batch with count:', count, 'ItemRequestDto:', itemRequestDto);
    return this.http.post<number>(`${this.API_BASE}/batch-add?count=${count}`, itemRequestDto).pipe(
      tap(response => console.log('✅ Batch add response:', response)),
      catchError((error: HttpErrorResponse) => {
        console.error('❌ Batch add API Error:', error);
        throw error;
      })
    );
  }

  // Utility Methods
  mapSizeCounts(sizeCounts: { [key: string]: number }, variantId: number): Size[] {
    return Object.entries(sizeCounts).map(([size, count], index) => ({
      id: variantId * 1000 + index, // Generate consistent ID based on variant
      variantId: variantId,
      size: size,
      availableCount: count
    }));
  }

  dedupeCategoriesByName(categories: Category[]): Category[] {
    const seen = new Set<string>();
    return categories.filter(c => {
      const key = (c.categoryName || '').trim().toLowerCase();
      if (seen.has(key)) { return false; }
      seen.add(key);
      return true;
    });
  }

  dedupeVariantsByDescription(variants: VariantDescription[]): VariantDescription[] {
    const seen = new Set<string>();
    return variants.filter(v => {
      const key = (v.variantDescription || '').trim().toLowerCase();
      if (seen.has(key)) { return false; }
      seen.add(key);
      return true;
    });
  }

  findExistingInventoryItem(
    inventoryData: CostumeInventory[],
    categoryId: number,
    variantId: number,
    size: string,
    categoryName?: string,
    variantDescription?: string
  ): CostumeInventory | undefined {
    return inventoryData.find(item => {
      // Try to match by ID if available, otherwise match by names
      const matchesCategory = item.categoryId === categoryId ||
        (categoryName && item.categoryName === categoryName);
      const matchesVariant = item.variantId === variantId ||
        (variantDescription && item.variantDescription === variantDescription);

      return matchesCategory && matchesVariant && item.size === size;
    });
  }

  generateSerialNumbers(count: number, prefix: string = 'SN'): string[] {
    const timestamp = Date.now();
    return Array.from({ length: count }, (_, i) => `${prefix}${timestamp}${String(i).padStart(3, '0')}`);
  }

  calculateNewTotal(currentCount: number, inputCount: number): number {
    return Math.max(0, currentCount + inputCount);
  }

  // Toast Methods
  showToast(message: string, type: ToastMessage['type'] = 'info', duration: number = 3000): void {
    this.toastSubject.next({ message, type, duration });

    // Auto-clear toast after duration
    setTimeout(() => {
      this.toastSubject.next(null);
    }, duration);
  }

  showSuccess(message: string): void {
    this.showToast(message, 'success');
  }

  showError(message: string): void {
    this.showToast(message, 'error', 5000);
  }

  showInfo(message: string): void {
    this.showToast(message, 'info');
  }

  clearToast(): void {
    this.toastSubject.next(null);
  }
}
