package com.bnt.bcp.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class CountryStateDto extends BaseDto {

    private String code;

    private String stateName;

    private CountryDto country;
    
    private Integer countryId;

    private Character active;

}
