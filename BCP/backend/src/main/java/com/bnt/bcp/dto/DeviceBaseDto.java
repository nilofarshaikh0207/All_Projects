package com.bnt.bcp.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class DeviceBaseDto {

    private DeviceDto deviceDto;

    private TerminalDto terminalDto;
}
