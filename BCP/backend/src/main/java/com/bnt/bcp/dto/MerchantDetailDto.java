package com.bnt.bcp.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class MerchantDetailDto {

    private String address1;
 
    private String address2;
 
    private String city;
 
    private String zip;
 
    private CountryWrapperDto country;
 
    private CountryStateDto countryState;
 
    private String phone;
 
    private String fax;

    private String email;

}
