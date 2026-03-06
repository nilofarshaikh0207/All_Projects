import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DeviceType } from '../../models/DeviceType';
import { ResponseEntityData } from '../../models/ResponseEntityData';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DeviceTypeService {
  private readonly baseURL = environment.domainUrl + `/device-type`;

  constructor(private readonly http: HttpClient) {}

  /** Create a new Device Type */
  createDeviceType(deviceType: DeviceType): Observable<ResponseEntityData> {
    return this.http.post<ResponseEntityData>(this.baseURL, deviceType);
  }

  /** Get all Device Types */
  getAllDeviceTypes(): Observable<ResponseEntityData> {
    return this.http.get<ResponseEntityData>(this.baseURL);
  }

  /** Get Device Type by ID */
  getDeviceTypeById(id: number): Observable<ResponseEntityData> {
    return this.http.get<ResponseEntityData>(`${this.baseURL}/${id}`);
  }

  /** Get all Device Type IDs and Codes */
  getAllDeviceTypeIdAndCode(): Observable<ResponseEntityData> {
    return this.http.get<ResponseEntityData>(`${this.baseURL}/filter`);
  }

  /** Update Device Type by ID */
  updateDeviceType(id: number, deviceType: DeviceType): Observable<ResponseEntityData> {
    return this.http.put<ResponseEntityData>(`${this.baseURL}/${id}`, deviceType);
  }

  /** Delete Device Type by ID */
  deleteDeviceType(id: number): Observable<ResponseEntityData> {
    return this.http.delete<ResponseEntityData>(`${this.baseURL}/${id}`);
  }
}
