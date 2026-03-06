package com.bnt.bcp.databasesync.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class InstitutionDetailDto extends BaseDto {
    private String address1;
    private String address2;
    private String city;
    private Integer state;
    private String postalCode;
    private Integer countryId;
    private String phone;
    private String fax;
    private String webSite;
    private String officialEmail;
    private Integer institutionId;
}

