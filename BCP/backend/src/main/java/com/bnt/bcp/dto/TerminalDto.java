package com.bnt.bcp.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class TerminalDto extends BaseDto {
    
    @JsonProperty("terminalId")
    private String terminalId;

    @JsonProperty("name")
    private String name;

    @JsonProperty("terminalCode")
    private String code;

    @JsonProperty("macaddress")
    private String macAddress;

    @JsonProperty("eppserialnumber")
    private String eppSerialNumber;

    @JsonProperty("description")
    private String description;

    @JsonProperty("institution")
    private GenericWrapper institution;

    @JsonProperty("institutionGroup")
    private GenericWrapper institutionGroup;

    @JsonProperty("location")
    private GenericWrapper location;

    @JsonProperty("type")
    private GenericWrapper deviceType;

    @JsonProperty("terminalModel")
    private GenericWrapper terminalModel;

    @JsonProperty("detail")
    private TerminalAddressDetailDto addressDetail;

    @JsonProperty("option")
    private TerminalOptionDto atmOption;

    @JsonProperty("rklFlag")
    private Boolean rklFlag;

    @JsonProperty("locked")
    private Character locked;

    @JsonProperty("terminalTag")
    private List<TerminalTagDto> terminalTag;

    @JsonProperty("locationInherit")
    private boolean locationInherit;

    @JsonProperty("branchSortCode")
    private Integer branchSortCode;

    @JsonProperty("additionalAttribute")
    private String additionalAttribute;

}
