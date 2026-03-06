package com.bnt.bcp.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.sql.Timestamp;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class DeviceDto extends BaseDto {

    private GenericWrapper location;

    private GenericWrapper merchant;

    private GenericWrapper merchantInstitution;

    private String code;

    private GenericWrapper type;

    private String reversalTimeout;

    private Character posSafetyFlag;

    private String pedSerialNo;

    private String name;

    private Timestamp activateOn;

    private Character locked;

    private Character deleted;

    private String pedId;

    private String additionalAttribute;

    @JsonIgnoreProperties({"deviceModelConfiguration","deviceType"})
    private DeviceModelDto deviceModelId;

}
