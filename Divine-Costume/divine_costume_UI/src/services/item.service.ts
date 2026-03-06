import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../environments/environment';

// Request DTOs expected by backend
export interface CostumeCategoryRequestDto {
  categoryName: string;
  categoryDescription: string;
}

export interface CostumeVariantRequestDto {
  variantDescription: string;
  style: string;
  primaryColor: string;
  secondaryColor: string;
  tertiaryColor: string;
}

export interface CostumeRequestDto {
  costumeId?: number;
  numberOfItems: number;
  size: string;
  serialNumber: number;
  purchasePrice: number;
  rentalPricePerDay: number;
  deposit: number;
  isRentable: boolean;
}

export interface CostumeItemRequestDto {
  itemName: string;
  rentalPricePerDay: number;
  deposit: number;
  imageUrl: string;
}

export interface CostumeImageRequestDto {
  image1?: string;
  image2?: string;
  image3?: string;
}

export interface ItemRequestDto {
  category: CostumeCategoryRequestDto;
  variant: CostumeVariantRequestDto;
  costume: CostumeRequestDto;
  items: CostumeItemRequestDto[];
  images: CostumeImageRequestDto;
}

// Response DTO aligned with backend
export interface ItemResponseDto {
  categoryId: number;
  categoryName: string;
  categoryDescription: string;
  variantId: number;
  variantDescription: string;
  style: string;
  primaryColor: string;
  secondaryColor: string;
  tertiaryColor: string;
  costumeId: number;
  numberOfItems: number;
  size: string;
  serialNumber: number;
  purchasePrice: number;
  rentalPricePerDay: number;
  deposit: number;
  isRentable: boolean;
  items: Array<{ id: number; itemName: string; rentalPricePerDay: number; deposit: number; imageUrl: string }>;
  images: { id: number; image1: string; image2: string; image3: string };
  groupQuantity?: number;
}

export interface MessageResponse<T> {
  status: string;
  message: string;
  data: T;
}

// Pagination Interface
export interface PagedResponse<T> {
  content: T[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ItemService {
  private apiUrl = `${environment.apiUrl}/items`;

  constructor(private http: HttpClient) { }

  uploadExcel(file: File): Observable<MessageResponse<ItemResponseDto[]>> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<MessageResponse<ItemResponseDto[]>>(`${this.apiUrl}/upload`, formData);
  }

  addFullCostume(item: ItemRequestDto): Observable<MessageResponse<ItemResponseDto>> {
    return this.http.post<MessageResponse<ItemResponseDto>>(`${this.apiUrl}/add-full`, item);
  }

  updateFullCostume(costumeId: number, item: ItemRequestDto): Observable<MessageResponse<ItemResponseDto>> {
    return this.http.put<MessageResponse<ItemResponseDto>>(`${this.apiUrl}/update-full/${costumeId}`, item);
  }

  deleteCostume(costumeId: number): Observable<MessageResponse<string>> {
    return this.http.delete<MessageResponse<string>>(`${this.apiUrl}/costume/${costumeId}`);
  }

  getAllItems(): Observable<ItemResponseDto[]> {
    return this.http.get<ItemResponseDto[]>(`${this.apiUrl}/getAll`);
  }

  getAllItemsPaginated(page: number, size: number, category: string = '', itemSize: string = '', search: string = ''): Observable<PagedResponse<ItemResponseDto>> {
    let url = `${this.apiUrl}/getAllPaginated?page=${page}&size=${size}`;
    if (category) url += `&category=${encodeURIComponent(category)}`;
    if (itemSize) url += `&itemSize=${encodeURIComponent(itemSize)}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;

    return this.http.get<MessageResponse<PagedResponse<ItemResponseDto>>>(url)
      .pipe(map(response => response.data));
  }

  getAllCategories(): Observable<any[]> {
    return this.http.get<any>(`${environment.apiUrl}/api/category`).pipe(
      map(res => res.data || [])
    );
  }

  getAllSizes(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/sizes`);
  }

  getItemsByCategory(categoryName: string): Observable<ItemResponseDto[]> {
    return this.http.get<ItemResponseDto[]>(`${this.apiUrl}/getAll`).pipe(
      map((items: ItemResponseDto[]) =>
        items.filter(item => item.categoryName.toLowerCase() === categoryName.toLowerCase())
      )
    );
  }

  getNextSerialNumber(params: {
    categoryName: string;
    primaryColor: string;
    secondaryColor?: string;
    tertiaryColor?: string;
    size: string;
  }): Observable<number> {
    const { categoryName, primaryColor, secondaryColor = '', tertiaryColor = '', size } = params;
    const url = `${this.apiUrl}/next-serial?categoryName=${encodeURIComponent(categoryName)}&primaryColor=${encodeURIComponent(primaryColor)}&secondaryColor=${encodeURIComponent(secondaryColor)}&tertiaryColor=${encodeURIComponent(tertiaryColor)}&size=${encodeURIComponent(size)}`;
    return this.http.get<number>(url);
  }

  uploadImages(files: File[]): Observable<MessageResponse<string[]>> {
    const formData = new FormData();
    files.forEach(file => {
      formData.append('files', file);
    });
    return this.http.post<MessageResponse<string[]>>(`${environment.apiUrl}/api/files/upload-images`, formData);
  }
}
