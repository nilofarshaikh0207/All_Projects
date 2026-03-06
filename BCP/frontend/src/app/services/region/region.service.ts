import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Region } from '../../models/Region';
import { ResponseEntityData } from '../../models/ResponseEntityData';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class RegionService {
  private readonly baseURL = environment.domainUrl + `/regions`;

  constructor(private readonly http: HttpClient) {}

  createRegion(region: Region): Observable<ResponseEntityData> {
    return this.http.post<ResponseEntityData>(this.baseURL, region);
  }

  getAllRegions(): Observable<ResponseEntityData> {
    return this.http.get<ResponseEntityData>(this.baseURL);
  }

  deleteRegion(id: number): Observable<ResponseEntityData> {
    return this.http.delete<ResponseEntityData>(`${this.baseURL}/${id}`);
  }
}
