import { Device } from "./Device";
import { Terminal } from "./Terminal";

export interface DeviceBaseDto {
    deviceDto: Device;
    terminalDto: Terminal;
}
