package com.bnt.bcp.databasesync.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class AcquirerMappingSyncDto extends BaseDto {
    private Integer locationId;
    private Integer merchantId;
    private Integer acquirerIdConfigId;
    private Integer deviceId;
    private Integer paymentMethodId;
    private Character active;
    private Character deleted;
}

