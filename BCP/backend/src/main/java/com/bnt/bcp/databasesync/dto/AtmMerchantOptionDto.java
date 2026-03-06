package com.bnt.bcp.databasesync.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class AtmMerchantOptionDto {
    private Integer id;
    private Boolean dccFlag;
    private Integer currency;
    private String masterKeyExpiryTimeUnit;
    private String pinkeyExpiryTimeUnit;
    private int masterKeyExpiryValue;
    private int pinkeyExpiryPeriod;
}
