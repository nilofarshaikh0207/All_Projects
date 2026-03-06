package com.bnt.dataclient.atm.dto;

import com.bnt.dataclient.dto.BaseDto;
import com.bnt.dataclient.dto.DetailSyncDto;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class AtmMerchantDto extends BaseDto {
    private Integer merchantInstitution;
    private String code;
    private String name;
    private String description;
    private Character locked;
    private Character deleted;
    private AtmMerchantOptionDto atmOption;
    private DetailSyncDto addressDetail;
}
