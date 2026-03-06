package com.bnt.bcp.databasesync.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class AcquirerIdConfigSyncDto extends BaseDto {

    private String code;
    private String name;
    private String description;
    private Integer countryId;
    private boolean active;
    private Character deleted;
    private String onusValidate;
    private Character refundOffline;
    private boolean adviceMatch;

    @JsonProperty("pos_sms")
    private String posSms;

    @JsonProperty("pos_dms")
    private String posDms;

    @JsonProperty("txntype_sms")
    private String txntypeSms;

    @JsonProperty("txntype_dms")
    private String txntypeDms;

    @JsonProperty("accounttype_sms")
    private String accounttypeSms;
}
