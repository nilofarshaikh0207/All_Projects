package com.bnt.bcp.databasesync.dto;

import com.bnt.bcp.entity.TerminalAddressDetail;
import com.bnt.bcp.entity.TerminalModel;
import com.bnt.bcp.entity.TerminalOption;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class TerminalDto extends BaseDto {
    private String terminalId;
    private String macAddress;
    private String eppSerialNumber;
    private String description;
    private Integer institutionGroup;
    private TerminalModel terminalModel;
    private TerminalAddressDetail addressDetail;
    private TerminalOption atmOption;
    private Boolean rkIFlag;
    private Character deleted;
    private Boolean inheritAddress;
    private Integer branchSortCode;
}
