package com.bnt.dataclient.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class CountryStateSyncUpDto extends BaseDto {

    private String code;

    private String stateName;

    private CountrySyncDto country;
    
    private Integer countryId;

    private Character active;
}
