package com.bnt.dataclient.atm.dto;

import com.bnt.dataclient.dto.BaseDto;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class TagDto extends BaseDto{
    private String tagName;
    private Boolean deleted;
}
