package com.bnt.bcp.databasesync.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class CountryStateSyncDto extends BaseDto {

    private String code;

    private String stateName;

    private CountrySyncDto country;
    
    private Integer countryId;

    private Character active;
}
