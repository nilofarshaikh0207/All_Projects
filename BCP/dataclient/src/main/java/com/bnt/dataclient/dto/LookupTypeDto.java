package com.bnt.dataclient.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class LookupTypeDto extends BaseDto {
    private String name;
    private String description;
    private Character modifiable;
}
