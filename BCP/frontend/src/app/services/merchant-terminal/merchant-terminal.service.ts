import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DeviceBaseDto } from 'src/app/models/DeviceBaseDto';
import { Terminal } from 'src/app/models/Terminal';
import { environment } from 'src/environments/environment';
import { TerminalToggleDto } from 'src/app/models/TerminalToggleDto';

@Injectable({
  providedIn: 'root'
})
export class MerchantTerminalService {
  private apiUrl = environment.domainUrl + `/terminals`;

  constructor(private http: HttpClient) { }

  getAllMerchantTerminals(): Observable<any> {
    return this.http.get<any>(this.apiUrl);
  }

  getMerchantTerminalById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  createMerchantTerminal(deviceBaseDto: DeviceBaseDto): Observable<any> {
    return this.http.post<any>(this.apiUrl, deviceBaseDto);
  }

  updateMerchantTerminal(deviceBaseDto: DeviceBaseDto): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}`, deviceBaseDto);
  }

  updateTerminalToggle(id: number, toggleDto: TerminalToggleDto): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, toggleDto);
  }

  deleteMerchantTerminal(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`);
  }
}
