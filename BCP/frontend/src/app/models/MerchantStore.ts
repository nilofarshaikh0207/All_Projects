import { Coordinate } from "./Coordinate";
import { DtoWrapper } from "./DtoWrapper";
import { GenericWrapper } from "./GenericWrapper";
import { MerchantDetail } from "./MerchantDetail";

export interface MerchantStore {
  id?: number;
  code: string;
  name: string;
  merchant: GenericWrapper;
  merchantInstitution: GenericWrapper;
  description: string;
  activateOn: string;
  expiryOn: string;
  expired?: boolean;
  storeId?: string;
  deleted: string;
  posSafetyFlag: string;
  region: DtoWrapper;
  locked: string;
  sublocation: boolean;
  parentLocationId?: DtoWrapper | null;
  message?: string;
  locationDetailDto: MerchantDetail;
  coordinates: Coordinate;
}
