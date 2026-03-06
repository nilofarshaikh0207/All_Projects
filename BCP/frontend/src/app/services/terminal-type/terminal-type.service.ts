import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TerminalType } from '../../models/TerminalTypes';
import { ResponseEntityData } from '../../models/ResponseEntityData';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class TerminalTypeService {
  private readonly baseURL = environment.domainUrl + `/terminal-types`;

  constructor(private readonly http: HttpClient) {}

  createTerminalType(terminalType: TerminalType): Observable<ResponseEntityData> {
    return this.http.post<ResponseEntityData>(this.baseURL, terminalType);
  }

  getAllTerminalTypes(): Observable<TerminalType[]> {
    return this.http.get<TerminalType[]>(this.baseURL);
  }

  getAllTerminalTypesIdAndName(): Observable<TerminalType> {
    return this.http.get<TerminalType>(`${this.baseURL}/filter`);
  }

  getTerminalTypeById(id: number): Observable<TerminalType> {
    return this.http.get<TerminalType>(`${this.baseURL}/${id}`);
  }

  updateTerminalType(id: number, terminalType: TerminalType): Observable<ResponseEntityData> {
    return this.http.put<ResponseEntityData>(`${this.baseURL}/${id}`, terminalType);
  }

  deleteTerminalType(id: number): Observable<ResponseEntityData> {
    return this.http.delete<ResponseEntityData>(`${this.baseURL}/${id}`);
  }
}
