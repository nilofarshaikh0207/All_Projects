package com.bnt.dataclient.atm.dto;

import com.bnt.dataclient.dto.BaseDto;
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
