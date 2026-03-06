package com.bnt.bcp.databasesync.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

import com.bnt.bcp.databasesync.dto.LocationSyncDto;
import com.bnt.bcp.entity.Location;

import java.util.List;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface LocationSyncMapper {

    @Mapping(target = "merchantId", source = "location.merchant.id")
    @Mapping(target = "locationDetail.address1", source = "location.locationDetail.address1")
    @Mapping(target = "locationDetail.address2", source = "location.locationDetail.address2")
    @Mapping(target = "locationDetail.city", source = "location.locationDetail.city")
    @Mapping(target = "locationDetail.zip", source = "location.locationDetail.zip")
    @Mapping(target = "locationDetail.phone", source = "location.locationDetail.phone")
    @Mapping(target = "locationDetail.fax", source = "location.locationDetail.fax")
    @Mapping(target = "locationDetail.website", source = "location.locationDetail.website")
    @Mapping(target = "locationDetail.email", source = "location.locationDetail.email")
    LocationSyncDto toDto(Location location);

    List<LocationSyncDto> toDtoList(List<Location> locations);
}


