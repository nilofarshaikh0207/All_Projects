package com.bnt.bcp.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class CurrencyDto extends BaseDto {

    private String code;

    private String isoCode;

    private String currencyName;

    private String currencyMinorUnit;

    private Character active;

}

