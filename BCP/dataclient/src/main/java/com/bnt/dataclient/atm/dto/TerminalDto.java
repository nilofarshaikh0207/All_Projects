package com.bnt.dataclient.atm.dto;

import com.bnt.dataclient.dto.BaseDto;
import com.bnt.dataclient.entity.TerminalAddressDetail;
import com.bnt.dataclient.entity.TerminalModel;
import com.bnt.dataclient.atm.entity.TerminalOption;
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
    private Boolean rklFlag;
    private Character deleted;
    private Boolean inheritAddress;
    private Integer branchSortCode;
}
