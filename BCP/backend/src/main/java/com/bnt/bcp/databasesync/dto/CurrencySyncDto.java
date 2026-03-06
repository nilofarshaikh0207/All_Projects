package com.bnt.bcp.databasesync.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class CurrencySyncDto extends BaseDto {
    private String code;
    private String isoCode;
    private String currencyName;
    private boolean active;
    private String currencyMinorUnit;
    private Character deleted;
}
