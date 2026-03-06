export interface AdditionalAttribute {
  name: string;
  value: string;
}

export interface MerchantTerminal {
  id?: number;
  name: string;
  deviceType: number | string;
  atmTerminalId?: string;
  branchSortCode?: string;
  deviceModelType: string;
  merchantGroup: string;
  merchantChain: string;
  merchantStore: string;
  macAddress: string;
  eppSerialNumber: string;
  pedId?: string;
  description: string;
  additionalAttributes?: AdditionalAttribute[];
  activateOn: string;
  activeTo?: string;
  posSafety: boolean;
  status: boolean;
  inheritAddress?: boolean;
  rklFlag?: boolean;
  currencyInherit?: boolean;
  currency?: any;
  dccInherits?: boolean;
  dcc?: boolean;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  country?: any;
  zipCode?: string;
  latitude?: string;
  longitude?: string;
  email?: string;
  phoneNumber?: string;
  terminalTags?: Array<{ name: string, value: string }>;
}
