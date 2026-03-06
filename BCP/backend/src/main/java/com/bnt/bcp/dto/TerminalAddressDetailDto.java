package com.bnt.bcp.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class TerminalAddressDetailDto extends BaseDto {

    @JsonProperty("address1")
    private String address1;

    @JsonProperty("address2")
    private String address2;

    @JsonProperty("city")
    private String city;

    @JsonProperty("postalCode")
    private String postalCode;

    @JsonProperty("country")
    private GenericWrapper country;

    @JsonProperty("phone")
    private String phone;

    @JsonProperty("email")
    private String email;

    private String latitude;

    private String longitude;
}
