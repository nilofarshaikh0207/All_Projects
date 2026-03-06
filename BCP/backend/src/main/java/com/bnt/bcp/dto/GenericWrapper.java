package com.bnt.bcp.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class GenericWrapper {

    private Integer id;

    private String name;

    private String code;
    
    private Character active;
}
