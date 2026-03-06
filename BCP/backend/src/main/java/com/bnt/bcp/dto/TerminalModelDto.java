package com.bnt.bcp.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class TerminalModelDto extends BaseDto {
    private TerminalTypeDto type;
    private TerminalVendorDto vendor;
    private TerminalSitingDto siting;
    private String modelname;
    private Integer status;
    private Integer deleted;

}
