package com.bnt.dataclient.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class TerminalSitingDto extends BaseDto {
    private String name;
    private Integer status;
    private Integer deleted;
}
