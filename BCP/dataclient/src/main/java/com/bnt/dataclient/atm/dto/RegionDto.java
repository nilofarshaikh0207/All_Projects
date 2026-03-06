package com.bnt.dataclient.atm.dto;

import com.bnt.dataclient.dto.BaseDto;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class RegionDto extends BaseDto {
    private Character deleted;
    private String name;
    private boolean locked;
}
