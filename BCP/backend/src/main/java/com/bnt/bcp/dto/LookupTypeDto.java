package com.bnt.bcp.dto;

import java.util.List;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class LookupTypeDto extends BaseDto {

    private String name;

    private String description;

    private List<LookupValueDto> lookupValues;

    private Character modifiable;

}