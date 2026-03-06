import { GenericWrapper } from "./GenericWrapper";

export interface TerminalAddressDetail {
    id?: number;
    address1?: string;
    address2?: string;
    city?: string;
    postalCode?: string;
    country?: GenericWrapper;
    phone?: string;
    email?: string;
    latitude?: string;
    longitude?: string;
}
