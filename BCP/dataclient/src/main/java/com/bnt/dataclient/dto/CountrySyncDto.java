package com.bnt.dataclient.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class CountrySyncDto extends BaseDto {

    private String code;
    
    private String countryName;

    private Integer currencyId;

    private String isoCode;

    private String shortCode;

    private String isdCode;
    
    private boolean active;
}
