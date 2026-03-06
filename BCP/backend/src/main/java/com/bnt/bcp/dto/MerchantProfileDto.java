package com.bnt.bcp.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class MerchantProfileDto extends BaseDto {

    private String partialAuth;

    private String velocity;

    private String categoryCode;

    private String services;

    private String additionalServices;

}
