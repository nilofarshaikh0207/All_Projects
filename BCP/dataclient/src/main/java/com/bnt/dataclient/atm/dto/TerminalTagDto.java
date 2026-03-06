package com.bnt.dataclient.atm.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class TerminalTagDto {
    private Integer id;
    private Integer tagId;
    private Integer terminalId;
    private String tagValue;
    private String tagName;
    private String atmTerminalId;
    private Boolean deleted;
}
