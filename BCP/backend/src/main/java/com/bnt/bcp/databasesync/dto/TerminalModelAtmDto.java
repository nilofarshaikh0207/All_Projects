package com.bnt.bcp.databasesync.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class TerminalModelAtmDto extends BaseDto {
    private Integer type;
    private Integer vendor;
    private Integer siting;
    private String modelname;
    private Integer status;
    private Integer deleted;
}
