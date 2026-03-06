package com.bnt.dataclient.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class MerchantAcquirerSyncDto extends BaseDto {
    private String entityType;
    private String entityCode;
    private Integer processor;
    private Integer acquirerCodeId;
    private Character deleted;
    private boolean active;
}
