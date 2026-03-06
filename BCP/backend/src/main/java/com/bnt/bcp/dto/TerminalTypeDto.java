package com.bnt.bcp.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class TerminalTypeDto extends BaseDto {
    private String type;
    private Integer status;
    private Integer deleted;
}
