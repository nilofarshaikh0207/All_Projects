package com.bnt.bcp.databasesync.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class LookupValueDto extends BaseDto {
    private String value;
    private String description;
    private Integer lookupTypeId;
    private Character modifiable;
    private Character active;
}

