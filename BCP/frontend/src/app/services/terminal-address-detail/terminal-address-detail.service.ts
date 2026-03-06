import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TerminalAddressDetail } from '../../models/TerminalAddressDetail';
import { ResponseEntityData } from '../../models/ResponseEntityData';
import { environment } from 'src/environments/environment';

@Injectable({
    providedIn: 'root'
})
export class TerminalAddressDetailService {
    private readonly baseURL = environment.domainUrl + `/terminal-address-details`;

    constructor(private readonly http: HttpClient) { }

    /**
     * Create a new terminal address detail
     * @param terminalAddressDetail Terminal address detail data to create
     * @returns Observable with response containing the created ID
     */
    createTerminalAddressDetail(terminalAddressDetail: TerminalAddressDetail): Observable<ResponseEntityData> {
        return this.http.post<ResponseEntityData>(this.baseURL, terminalAddressDetail);
    }

    /**
     * Get terminal address detail by ID
     * @param id Terminal address detail ID
     * @returns Observable with terminal address detail data
     */
    getTerminalAddressDetailById(id: number): Observable<ResponseEntityData> {
        return this.http.get<ResponseEntityData>(`${this.baseURL}/${id}`);
    }

    /**
     * Get all terminal address details
     * @returns Observable with list of all terminal address details
     */
    getAllTerminalAddressDetails(): Observable<ResponseEntityData> {
        return this.http.get<ResponseEntityData>(this.baseURL);
    }

    /**
     * Update an existing terminal address detail
     * @param id Terminal address detail ID
     * @param terminalAddressDetail Updated terminal address detail data
     * @returns Observable with response containing the updated ID
     */
    updateTerminalAddressDetail(id: number, terminalAddressDetail: TerminalAddressDetail): Observable<ResponseEntityData> {
        return this.http.put<ResponseEntityData>(`${this.baseURL}/${id}`, terminalAddressDetail);
    }

    /**
     * Delete a terminal address detail
     * @param id Terminal address detail ID
     * @returns Observable with deletion response
     */
    deleteTerminalAddressDetail(id: number): Observable<ResponseEntityData> {
        return this.http.delete<ResponseEntityData>(`${this.baseURL}/${id}`);
    }
}
