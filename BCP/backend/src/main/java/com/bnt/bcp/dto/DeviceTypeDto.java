package com.bnt.bcp.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class DeviceTypeDto extends BaseDto {

    private Character deleted;

    private String code;

    private Character locked;
}
