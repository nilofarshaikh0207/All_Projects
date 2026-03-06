package com.bnt.bcp.databasesync.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class MerchantProfileSyncDto extends BaseDto {
    private String category;
    private String services;
    private String partialAuth;
    private String velocity;
}
