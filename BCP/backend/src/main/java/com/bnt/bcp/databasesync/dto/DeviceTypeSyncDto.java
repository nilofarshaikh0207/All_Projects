package com.bnt.bcp.databasesync.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class DeviceTypeSyncDto extends BaseDto {
    private String Code;
    private Character deleted;
    private Character locked;
}
