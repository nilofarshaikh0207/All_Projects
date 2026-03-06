export interface TerminalVendor {
  id: number;
  name: string;
  status: number;
  deleted: number;
}

export interface TerminalType {
  id: number;
  type: string;
  status: number;
  deleted: number;
}

export interface TerminalSiting {
  id: number;
  name: string;
  status: number;
 // deleted: number;
}

export interface TerminalModel {
  id?: number;
  modelname: string;
  vendor?: TerminalVendor;
  type?: TerminalType;
  siting?: TerminalSiting;
  deleted: number;
}
