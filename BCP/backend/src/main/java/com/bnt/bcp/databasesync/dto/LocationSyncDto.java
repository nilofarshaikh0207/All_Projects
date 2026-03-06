package com.bnt.bcp.databasesync.dto;

import java.sql.Timestamp;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class LocationSyncDto extends BaseDto {
    private Integer merchantId;
    private String code;
    private String name;
    private String description;
    private Timestamp activateOn;
    private Timestamp expiryOn;
    private Character deleted;
    private Character locked;
    private Double latitude;
    private Double longitude;
    private DetailSyncDto locationDetail;
    private Character posSafetyFlag;
    private String reversalTimeout;
    private String additionalAttribute;
    private String storeId;
    private Integer region;
    private boolean subLocation;
    private Integer parentLocationId;
}

