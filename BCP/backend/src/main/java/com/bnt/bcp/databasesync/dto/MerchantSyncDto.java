package com.bnt.bcp.databasesync.dto;

import java.sql.Timestamp;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class MerchantSyncDto extends BaseDto {
    private Integer merchantGroup;
    private String code;
    private String name;
    private String description;
    private Timestamp activateOn;
    private Timestamp expiryOn;
    private Character locked;
    private Character deleted;
    private DetailSyncDto merchantDetail;
    private MerchantProfileSyncDto merchantProfile;
    private Character posSafetyFlag;
    private String reversalTimeout;
    private String additionalAttribute;
}

