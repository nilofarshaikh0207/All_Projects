package com.bnt.dataclient.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class DeviceTypeSyncDto extends BaseDto {

    private Character deleted;

    private String code;

    private Character locked;
}
