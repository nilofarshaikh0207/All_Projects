package com.bnt.bcp.dto;

import com.fasterxml.jackson.annotation.JsonBackReference;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class DeviceModelConfigurationDto extends BaseDto {

    @JsonBackReference
    private DeviceModelDto deviceModel;

    private Integer version;

    private String configurationData;

    private String emvData;

    private Character active;

}
