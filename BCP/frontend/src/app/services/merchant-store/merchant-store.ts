import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { MerchantStore } from 'src/app/models/MerchantStore';
import { ResponseEntityData } from '../../models/ResponseEntityData';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class MerchantStoreService {
  private readonly baseURL = environment.domainUrl + `/locations`;

  constructor(private readonly http: HttpClient) { }

  createMerchantStore(merchantStore: MerchantStore): Observable<ResponseEntityData<MerchantStore>> {
    return this.http.post<ResponseEntityData<MerchantStore>>(this.baseURL, merchantStore);
  }

  getAllMerchantStores(): Observable<ResponseEntityData<MerchantStore[]>> {
    return this.http.get<ResponseEntityData<MerchantStore[]>>(this.baseURL);
  }

  getStoresByMerchantId(merchantId: number): Observable<ResponseEntityData<MerchantStore[]>> {
    return this.http.get<ResponseEntityData<MerchantStore[]>>(`${this.baseURL}/merchant/${merchantId}`);
  }

  getMerchantStoreById(id: number): Observable<ResponseEntityData<MerchantStore> | MerchantStore | MerchantStore[]> {
    return this.http.get<ResponseEntityData<MerchantStore> | MerchantStore | MerchantStore[]>(`${this.baseURL}/${id}`);
  }

  updateMerchantStore(id: number, merchantStore: MerchantStore): Observable<ResponseEntityData<MerchantStore>> {
    return this.http.put<ResponseEntityData<MerchantStore>>(`${this.baseURL}/${id}`, merchantStore);
  }

  deleteMerchantStore(id: number): Observable<ResponseEntityData<null>> {
    return this.http.delete<ResponseEntityData<null>>(`${this.baseURL}/${id}`);
  }
}
