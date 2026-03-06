import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private isoTangoBaseUrl = environment.isoTangoBaseUrl;

  constructor(private http: HttpClient) { }

  getConfigs(): Observable<any> {
    return this.http.get(`${this.isoTangoBaseUrl}/getConfigs`);
  }

  addResponseISO(requestBody: any, mti: string): Observable<any> {
    const params = new HttpParams().set('mti', mti);
    return this.http.post(`${this.isoTangoBaseUrl}/addResponse`, requestBody, {
      params,
      responseType: 'text' as 'json'
    });
  }

  getAllRequestByMti(mti: string): Observable<any> {
    return this.http.get(`${this.isoTangoBaseUrl}/getRequest/${encodeURIComponent(mti)}`);
  }

  getAllResponseByMti(mti: string): Observable<any> {
    return this.http.get(`${this.isoTangoBaseUrl}/getResponse/${encodeURIComponent(mti)}`);
  }

  getByteArrays(mti?: string): Observable<any> {
    if (mti) {
      const params = new HttpParams().set('mti', mti);
      return this.http.get(`${this.isoTangoBaseUrl}/getByteArray`, { params });
    }
    return this.http.get(`${this.isoTangoBaseUrl}/getByteArray`);
  }

  getLatestMtiHistory(limit: number = 1): Observable<any> {
    return this.http.get(`${this.isoTangoBaseUrl}/mti/latest`, {
      params: new HttpParams().set('limit', String(limit))
    });
  }

  getMtiApis(): Observable<any> {
    return this.http.get(`${this.isoTangoBaseUrl}/getMtiApis`);
  }

  saveMtiApiCatalog(payload: any): Observable<any> {
    return this.http.post(`${this.isoTangoBaseUrl}/mtiApi`, payload);
  }

  updateMtiApiCatalog(id: number, payload: any): Observable<any> {
    return this.http.put(`${this.isoTangoBaseUrl}/mtiApi/${id}`, payload);
  }

  getBackendTimeout(): Observable<{ seconds: number, check: boolean }> {
    return this.http.get<{ seconds: number, check: boolean }>(`${this.isoTangoBaseUrl}/timeout`);
  }

  setBackendTimeout(seconds: number, check: boolean): Observable<any> {
    const params = new HttpParams()
      .set('seconds', String(Math.max(0, seconds || 0)))
      .set('check', String(check));
    return this.http.post(`${this.isoTangoBaseUrl}/timeout`, {}, { params });
  }

  deleteMtiHistory(id: number): Observable<any> {
    return this.http.delete(`${this.isoTangoBaseUrl}/mti/history/${id}`, {
      responseType: 'text' as 'json'
    });
  }

  updateMtiHistory(id: number, data: any): Observable<any> {
    return this.http.put(`${this.isoTangoBaseUrl}/mti/history/${id}`, data, {
      responseType: 'text' as 'json'
    });
  }

  // ---- Data Elements (DE) ----
  deList(): Observable<any[]> {
    return this.http.get<any[]>(`${this.isoTangoBaseUrl}/de`);
  }

  deGet(number: number): Observable<any> {
    return this.http.get<any>(`${this.isoTangoBaseUrl}/de/${number}`);
  }

  deUpdate(number: number, body: { description: string }): Observable<any> {
    return this.http.put<any>(`${this.isoTangoBaseUrl}/de/${number}`, body);
  }

  deSeed(): Observable<any> {
    return this.http.post(`${this.isoTangoBaseUrl}/de/seed`, {}, { responseType: 'text' as 'json' });
  }
}
