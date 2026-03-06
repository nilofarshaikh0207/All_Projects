package com.bnt.dataclient.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Setter
@Getter
@ToString
public class CurrencySyncDto extends BaseDto {

    private String code;

    private String isoCode;

    private String currencyName;

    private String currencyMinorUnit;

    private boolean active;

    private Character deleted;
}
