package com.bnt.bcp.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class AcquirerIdConfigDto extends BaseDto {

    private String name;

    private String code;
    
    private String description;

    private Integer countryId;
     
    private CountryDto country;
    
    private Integer totalMerchantGroup;
    
    private Character onusValidate;
    
    private Character refundOffline;
    
    private Boolean adviceMatch;
    
    private String posSms;
    
    private String posDms;
    
    private String txtnypeSms;
    
    private String txtnypeDms;
    
    private String accounttypeSms;
    
    private String accounttypeDms;

    private Character deleted;

    private Character active;
    
}
