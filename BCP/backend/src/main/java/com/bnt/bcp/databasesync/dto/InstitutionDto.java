package com.bnt.bcp.databasesync.dto;

import java.sql.Timestamp;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class InstitutionDto extends BaseDto {
    private String code;
    private String name;
    private Character locked;
    private Character deleted;
    private String description;
    private Timestamp expiryOn;
    private Timestamp activateOn;
    private String status;
}

