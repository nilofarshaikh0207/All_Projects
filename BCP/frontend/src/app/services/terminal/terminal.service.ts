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
export class TerminalService {
  private apiUrl = environment.domainUrl + `/terminals`;

  constructor(private http: HttpClient) { }

  /**
   * Create a new terminal
   * @param terminalDto Terminal data to create
   * @returns Observable with the created terminal ID
   */
  createTerminal(terminalDto: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, terminalDto);
  }

  /**
   * Get terminal by ID
   * @param id Terminal ID
   * @returns Observable with terminal data
   */
  getTerminalById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  /**
   * Get all terminals (excluding deleted ones)
   * @returns Observable with list of terminals
   */
  getAllTerminals(): Observable<any> {
    return this.http.get<any>(this.apiUrl);
  }

  /**
   * Get all terminals with only ID and code
   * @returns Observable with map of terminal IDs and codes
   */
  getAllTerminalsIdAndCode(): Observable<Map<string, string>> {
    return this.http.get<Map<string, string>>(`${this.apiUrl}/id-code`);
  }

  /**
   * Update an existing terminal
   * @param deviceBaseDto Updated terminal data wrapped in DeviceBaseDto
   * @returns Observable with the updated terminal ID
   */
  updateTerminal(deviceBaseDto: DeviceBaseDto): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}`, deviceBaseDto);
  }

  /**
   * Delete a terminal (soft delete)
   * @param id Terminal ID
   * @returns Observable with deletion result
   */
  deleteTerminal(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`);
  }

  /**
   * Update terminal toggle status (locked or posSafetyFlag)
   * @param id Terminal ID
   * @param toggleDto Toggle data
   * @returns Observable with update result
   */
  updateTerminalToggle(id: number, toggleDto: TerminalToggleDto): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, toggleDto);
  }

  /**
   * Transform Terminal model to TerminalDto format expected by backend
   * @param terminal Terminal model from frontend
   * @returns TerminalDto object for backend
   */
  transformToTerminalDto(terminal: Terminal): any {
    const terminalDto: any = {
      name: terminal.name || '',
      terminalId: terminal.terminalId || '',
      code: terminal.code || '',
      macAddress: terminal.macAddress || '',
      eppSerialNumber: terminal.eppSerialNumber || '',
      description: terminal.description || '',
      inheritAddress: terminal.locationInherit || false,
      rklFlag: terminal.rklFlag || false,
      deleted: terminal.deleted || 'N'
    };

    // Map branchSortCode
    if (terminal.branchSortCode) {
      terminalDto.branchSortCode = terminal.branchSortCode;
    }

    // Map additionalAttribute
    if (terminal.additionalAttribute) {
      terminalDto.additionalAttribute = terminal.additionalAttribute;
    }

    // Map deviceType to type (GenericWrapper)
    if (terminal.deviceType) {
      terminalDto.type = {
        id: terminal.deviceType.id,
        code: terminal.deviceType.code || '',
        name: terminal.deviceType.name || '',
        active: terminal.deviceType.active || '1'
      };
    }

    // Map terminalModel (GenericWrapper)
    if (terminal.terminalModel) {
      terminalDto.terminalModel = {
        id: terminal.terminalModel.id,
        code: terminal.terminalModel.code || '',
        name: terminal.terminalModel.name || '',
        active: terminal.terminalModel.active || '1'
      };
    }

    // Map institutionGroup
    if (terminal.institutionGroup) {
      terminalDto.institutionGroup = {
        id: terminal.institutionGroup.id,
        code: '',
        name: '',
        active: '1'
      };
    }

    // Map addressDetail if present
    if (terminal.addressDetail) {
      terminalDto.addressDetail = terminal.addressDetail;
    }

    // Add id if updating
    if (terminal.id) {
      terminalDto.id = terminal.id;
    }

    return terminalDto;
  }

  /**
   * Transform TerminalDto from backend to Terminal model for frontend
   * @param terminalDto TerminalDto from backend
   * @returns Terminal model for frontend
   */
  transformFromTerminalDto(terminalDto: any): Terminal {
    const terminal: Terminal = {
      id: terminalDto.id,
      terminalId: terminalDto.terminalId,
      name: terminalDto.name,
      code: terminalDto.code,
      macAddress: terminalDto.macAddress,
      eppSerialNumber: terminalDto.eppSerialNumber,
      description: terminalDto.description,
      locationInherit: terminalDto.inheritAddress || false,
      rklFlag: terminalDto.rklFlag || false,
      deleted: terminalDto.deleted,
      branchSortCode: terminalDto.branchSortCode,
      additionalAttribute: terminalDto.additionalAttribute,
      institutionGroup: terminalDto.institutionGroup,
      institution: terminalDto.institution,
      location: terminalDto.location,
      terminalModel: terminalDto.terminalModel,
      terminalOption: terminalDto.terminalOption,
      addressDetail: terminalDto.addressDetail,
      deviceType: terminalDto.type,
      locked: terminalDto.locked,
      terminalTag: terminalDto.terminalTag || []
    };

    return terminal;
  }
}
