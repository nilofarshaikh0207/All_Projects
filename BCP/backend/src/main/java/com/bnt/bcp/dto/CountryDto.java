package com.bnt.bcp.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class CountryDto extends BaseDto {

    private String code;
    
    private String countryName;

    private Integer currencyId;

    private CurrencyDto currency;

    private String isoCode;

    private String shortCode;

    private String isdCode;
    
    private Character active;

}
