import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CostumeDto, CompleteCostumeDto, CostumePartsJoinDto } from '../models/costume.model';
import { MessageResponse } from '../models/message-response.model';
import { PagedResponse } from '../models/paged-response.model';
import { environment } from '../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class CostumeAdminService {
    private apiUrl = `${environment.apiUrl}/api/costume`;

    constructor(private http: HttpClient) { }

    findAllCostumesPaginated(page: number, size: number): Observable<MessageResponse<PagedResponse<CompleteCostumeDto>>> {
        return this.http.get<MessageResponse<PagedResponse<CompleteCostumeDto>>>(`${this.apiUrl}/paginated`, {
            params: { page: page.toString(), size: size.toString() }
        });
    }

    addNewCostume(costumePartsJoinList: CostumePartsJoinDto[]): Observable<MessageResponse<CompleteCostumeDto[]>> {
        return this.http.post<MessageResponse<CompleteCostumeDto[]>>(this.apiUrl, costumePartsJoinList);
    }

    findAllCostumes(): Observable<MessageResponse<CompleteCostumeDto[]>> {
        return this.http.get<MessageResponse<CompleteCostumeDto[]>>(this.apiUrl);
    }

    findCostumeById(costumeId: number): Observable<MessageResponse<CompleteCostumeDto>> {
        return this.http.get<MessageResponse<CompleteCostumeDto>>(`${this.apiUrl}/${costumeId}`);
    }

    updateCostume(costumeDto: CostumeDto): Observable<MessageResponse<CompleteCostumeDto>> {
        return this.http.put<MessageResponse<CompleteCostumeDto>>(this.apiUrl, costumeDto);
    }

    softDeleteCostume(costumeId: number): Observable<MessageResponse<CostumeDto>> {
        return this.http.delete<MessageResponse<CostumeDto>>(`${this.apiUrl}/${costumeId}`);
    }

    getCostumesByVariant(variantDesc: string): Observable<MessageResponse<CompleteCostumeDto[]>> {
        return this.http.get<MessageResponse<CompleteCostumeDto[]>>(`${this.apiUrl}/variant`, {
            params: { variantDesc }
        });
    }

    // --- Bin Operations ---

    findAllDeletedCostumes(): Observable<MessageResponse<CompleteCostumeDto[]>> {
        return this.http.get<MessageResponse<CompleteCostumeDto[]>>(`${this.apiUrl}/delete`);
    }

    undeleteCostume(costumeId: number): Observable<MessageResponse<CostumeDto>> {
        return this.http.put<MessageResponse<CostumeDto>>(`${this.apiUrl}/undelete/${costumeId}`, {});
    }

    permanentlyDeleteCostume(costumeId: number): Observable<MessageResponse<any>> {
        return this.http.delete<MessageResponse<any>>(`${this.apiUrl}/permanent/${costumeId}`);
    }
}
