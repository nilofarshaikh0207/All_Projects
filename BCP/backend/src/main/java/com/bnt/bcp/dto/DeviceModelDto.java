package com.bnt.bcp.dto;

import com.fasterxml.jackson.annotation.JsonManagedReference;

import java.util.List;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class DeviceModelDto extends BaseDto {

    private DeviceTypeDto deviceType;

    private String modelName;

    @JsonManagedReference
    private List<DeviceModelConfigurationDto> deviceModelConfiguration;

}