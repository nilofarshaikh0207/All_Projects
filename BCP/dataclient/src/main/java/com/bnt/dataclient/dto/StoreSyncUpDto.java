package com.bnt.dataclient.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class StoreSyncUpDto extends BaseDto{
    private String code;
    private String name;
    private String address;
    private String country;
    private String zipcode;

    private Integer institutionId;
    private Character locked;
    private Character deleted;
}
