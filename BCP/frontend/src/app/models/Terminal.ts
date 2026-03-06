import { GenericWrapper } from "./GenericWrapper";
import { TerminalAddressDetail } from "./TerminalAddressDetail";
import { TerminalOption } from "./TerminalOption";
import { TerminalTag } from "./TerminalTag";

export interface Terminal {
    id?: number;
    terminalId: string;
    name: string;
    code: string;
    macAddress: string;
    eppSerialNumber: string;
    description: string;
    institution: GenericWrapper;
    institutionGroup: GenericWrapper;
    location: GenericWrapper;
    deviceType: GenericWrapper;
    terminalModel: GenericWrapper;
    addressDetail: TerminalAddressDetail;
    terminalOption: TerminalOption;
    rklFlag: boolean;
    locked: string;
    terminalTag: TerminalTag[];
    locationInherit: boolean;
    branchSortCode: number;
    additionalAttribute: string;
    deleted?: string;
}
