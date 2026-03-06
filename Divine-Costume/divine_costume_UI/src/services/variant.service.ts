import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { NewVariantDto } from '../models/variant.model';
import { MessageResponse } from '../models/message-response.model';
import { PagedResponse } from '../models/paged-response.model';
import { environment } from '../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class VariantService {
    private apiUrl = `${environment.apiUrl}/api/variant`;

    constructor(private http: HttpClient) { }

    getAllVariantsPaginated(page: number, size: number): Observable<MessageResponse<PagedResponse<NewVariantDto>>> {
        return this.http.get<MessageResponse<PagedResponse<NewVariantDto>>>(`${this.apiUrl}/paginated`, {
            params: { page: page.toString(), size: size.toString() }
        });
    }

    createNewVariant(variantData: FormData): Observable<MessageResponse<NewVariantDto>> {
        return this.http.post<MessageResponse<NewVariantDto>>(this.apiUrl, variantData);
    }

    getAllVariants(): Observable<MessageResponse<NewVariantDto[]>> {
        return this.http.get<MessageResponse<NewVariantDto[]>>(this.apiUrl);
    }

    getVariantById(id: number): Observable<MessageResponse<NewVariantDto>> {
        return this.http.get<MessageResponse<NewVariantDto>>(`${this.apiUrl}/${id}`);
    }

    getCostumeCount(id: number): Observable<MessageResponse<number>> {
        return this.http.get<MessageResponse<number>>(`${this.apiUrl}/${id}/costume-count`);
    }

    updateVariant(variantData: FormData): Observable<MessageResponse<NewVariantDto>> {
        return this.http.put<MessageResponse<NewVariantDto>>(this.apiUrl, variantData);
    }

    deleteVariant(id: number): Observable<MessageResponse<string>> {
        return this.http.delete<MessageResponse<string>>(`${this.apiUrl}/${id}`);
    }

    getAllDeletedVariants(): Observable<MessageResponse<NewVariantDto[]>> {
        return this.http.get<MessageResponse<NewVariantDto[]>>(`${this.apiUrl}/deleted`);
    }

    undeleteVariant(id: number): Observable<MessageResponse<any>> {
        return this.http.put<MessageResponse<any>>(`${this.apiUrl}/undelete/${id}`, {});
    }

    getVariantsByCategory(categoryId: number): Observable<MessageResponse<NewVariantDto[]>> {
        return this.http.get<MessageResponse<NewVariantDto[]>>(`${this.apiUrl}/category/${categoryId}`);
    }
}
