package com.bnt.bcp.dto;

import java.sql.Timestamp;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class LocationDto extends BaseDto {

    private String code;

    private String name;

    private GenericWrapper merchant;

    private GenericWrapper merchantInstitution;

    private String description;

    private Timestamp activateOn;

    private Timestamp expiryOn;

    private boolean expired;

    private String storeId;

    private Character deleted;

    private Character posSafetyFlag;

    private DtoWrapper region;

    private Character locked;

    private Boolean sublocation;

    private DtoWrapper parentLocationId;

    private String message;

    private LocationDetailDto locationDetailDto;

    private CoordinateDto coordinates;

}