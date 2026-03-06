package com.bnt.bcp.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class AcquirerMappingDto extends BaseDto {

    private GenericWrapper location;

    private GenericWrapper merchant;

    private GenericWrapper acquirerIdConfig;

    private GenericWrapper device;

    private GenericWrapper paymentMethod;

    private Character deleted;

    private Character active;

}