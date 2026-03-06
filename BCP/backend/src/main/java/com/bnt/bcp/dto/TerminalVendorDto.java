package com.bnt.bcp.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class TerminalVendorDto extends BaseDto {
    private String name;
    private Integer status;
    private Integer deleted;
}
