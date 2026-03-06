package com.bnt.bcp.dto;

import com.bnt.bcp.databasesync.dto.StateDto;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class LocationDetailDto extends BaseDto {

    private String email;

    private String phone;

    private String fax;

    private String address1;

    private String address2;

    private String city;

    private CountryWrapperDto country;

    private StateDto countryState;

    private String zip;

    private String latitude;

    private String longitude;
}
