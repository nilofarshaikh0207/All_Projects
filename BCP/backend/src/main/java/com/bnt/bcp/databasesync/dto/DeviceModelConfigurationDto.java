package com.bnt.bcp.databasesync.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class DeviceModelConfigurationDto extends BaseDto {
    private Integer deviceModelId;
    private Integer version;
    private String configurationData;
    private String emvData;
    private Character active;
}

