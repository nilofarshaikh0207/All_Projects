package com.bnt.bcp.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class TerminalOptionDto {
    private Integer id;

    private Integer currencyInherit;

    private Integer currency;

    private Integer dccflag;

    private Integer dccInherit;
}
