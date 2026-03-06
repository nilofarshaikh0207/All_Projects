import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CategoryDto, CategoryResponseDto } from '../models/category.model';
import { MessageResponse } from '../models/message-response.model';
import { PagedResponse } from '../models/paged-response.model';
import { environment } from '../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class CategoryService {
    private apiUrl = `${environment.apiUrl}/api/category`;

    constructor(private http: HttpClient) { }

    getAllCategoriesPaginated(page: number, size: number): Observable<MessageResponse<PagedResponse<CategoryResponseDto>>> {
        return this.http.get<MessageResponse<PagedResponse<CategoryResponseDto>>>(`${this.apiUrl}/paginated`, {
            params: { page: page.toString(), size: size.toString() }
        });
    }

    addCategory(category: CategoryDto): Observable<MessageResponse<CategoryResponseDto>> {
        return this.http.post<MessageResponse<CategoryResponseDto>>(`${this.apiUrl}`, category);
    }

    getAllCategories(): Observable<MessageResponse<CategoryResponseDto[]>> {
        return this.http.get<MessageResponse<CategoryResponseDto[]>>(`${this.apiUrl}`);
    }

    getCategoryById(id: number): Observable<MessageResponse<CategoryResponseDto>> {
        return this.http.get<MessageResponse<CategoryResponseDto>>(`${this.apiUrl}/${id}`);
    }

    updateCategory(id: number, category: CategoryDto): Observable<MessageResponse<CategoryResponseDto>> {
        return this.http.put<MessageResponse<CategoryResponseDto>>(`${this.apiUrl}/${id}`, category);
    }

    deleteCategory(id: number): Observable<MessageResponse<CategoryResponseDto>> {
        return this.http.delete<MessageResponse<CategoryResponseDto>>(`${this.apiUrl}/${id}`);
    }

    restoreCategory(id: number): Observable<MessageResponse<CategoryResponseDto>> {
        return this.http.put<MessageResponse<CategoryResponseDto>>(`${this.apiUrl}/undelete/${id}`, {});
    }

    getAllDeletedCategories(): Observable<MessageResponse<CategoryResponseDto[]>> {
        return this.http.get<MessageResponse<CategoryResponseDto[]>>(`${this.apiUrl}/deleted`);
    }
}
