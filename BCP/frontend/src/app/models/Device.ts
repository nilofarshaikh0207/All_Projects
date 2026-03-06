import { GenericWrapper } from "./GenericWrapper";

export interface Device {
    id?: number;
    location: GenericWrapper;
    merchant: GenericWrapper;
    merchantInstitution: GenericWrapper;
    code: string;
    type: GenericWrapper;
    reversalTimeout: string;
    posSafetyFlag: string;
    pedSerialNo: string;
    name: string;
    activateOn: any;
    locked: string;
    deleted: string;
    pedId: string;
    additionalAttribute: string;
    deviceModelId: any;
}
