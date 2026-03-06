package com.bnt.dataclient.dto;

import com.bnt.dataclient.atm.dto.TerminalDto;

import java.sql.Timestamp;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class DeviceSyncDto extends BaseDto {
    private Integer locationId;

    private Integer merchantId;

    private String code;

    private Integer deviceType;

    private Timestamp activateOn;

    private Character locked;

    private Character deleted;

    private Character posSafetyFlag;

    private String reversalTimeout;

    private String additionalAttribute;

    private String pedId;

    private Integer deviceModelId;

    private String pedSerialNo;

    private TerminalDto terminal;

    private String name;

    private String userEmail;

    private String branchSortCode;

    private String terminalType;

    private boolean rklFlag;
}
