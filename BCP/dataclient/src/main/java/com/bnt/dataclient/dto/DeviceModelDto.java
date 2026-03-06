package com.bnt.dataclient.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class DeviceModelDto extends BaseDto {
    private Integer deviceTypeId;
    private String modelName;
}
