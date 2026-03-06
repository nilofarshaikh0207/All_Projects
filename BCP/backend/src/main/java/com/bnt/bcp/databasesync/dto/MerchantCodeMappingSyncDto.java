package com.bnt.bcp.databasesync.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class MerchantCodeMappingSyncDto extends BaseDto {
    private Integer processor;
    private Integer sourceAcquirer;
    private Integer sourceDevice;
    private Integer sourceLocation;
    private Integer sourceMerchant;
    private String destinationDevice;
    private String destinationLocation;
    private String destinationMerchant;
    private String destinationAcquirer;
    private boolean active;
    private Character deleted;
}

