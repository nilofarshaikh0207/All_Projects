package com.bnt.dataclient.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class StateDto extends BaseDto {

    private Integer countryId;
    private String code;
    private String stateName;
    private boolean active;
    private Character deleted;
}
