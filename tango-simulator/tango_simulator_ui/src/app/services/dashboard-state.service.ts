import { Injectable } from '@angular/core';

export interface DashboardRow {
  de: string;
  description: string;
  value: string;
}

@Injectable({ providedIn: 'root' })
export class DashboardStateService {
  private _requestRows: DashboardRow[] = [];
  private _responseRows: DashboardRow[] = [];
  private _requestMti: string = '';
  private _responseMti: string = '';
  private _lastCreatedAt: string | null = null; // ISO string
  private _requestByteArray: string = '';
  private _responseByteArray: string = '';

  get requestRows(): DashboardRow[] { return this._requestRows; }
  set requestRows(rows: DashboardRow[]) { this._requestRows = rows; }

  get responseRows(): DashboardRow[] { return this._responseRows; }
  set responseRows(rows: DashboardRow[]) { this._responseRows = rows; }

  get requestMti(): string { return this._requestMti; }
  set requestMti(value: string) { this._requestMti = value; }

  get responseMti(): string { return this._responseMti; }
  set responseMti(value: string) { this._responseMti = value; }

  get lastCreatedAt(): string | null { return this._lastCreatedAt; }
  set lastCreatedAt(value: string | null) { this._lastCreatedAt = value; }

  get requestByteArray(): string { return this._requestByteArray; }
  set requestByteArray(value: string) { this._requestByteArray = value; }

  get responseByteArray(): string { return this._responseByteArray; }
  set responseByteArray(value: string) { this._responseByteArray = value; }

  clear(): void {
    this._requestRows = [];
    this._responseRows = [];
    this._requestMti = '';
    this._responseMti = '';
    this._lastCreatedAt = null;
    this._requestByteArray = '';
    this._responseByteArray = '';
  }
}


