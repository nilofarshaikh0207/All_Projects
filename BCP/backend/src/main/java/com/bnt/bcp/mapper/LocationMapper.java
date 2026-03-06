package com.bnt.bcp.mapper;

import org.mapstruct.*;
import org.mapstruct.factory.Mappers;

import com.bnt.bcp.dto.LocationDto;
import com.bnt.bcp.entity.Country;
import com.bnt.bcp.entity.CountryState;
import com.bnt.bcp.entity.Location;
import com.bnt.bcp.entity.LocationAtm;
import com.bnt.bcp.entity.LocationDetail;

import java.util.List;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface LocationMapper {

    LocationMapper INSTANCE = Mappers.getMapper(LocationMapper.class);

    Location toEntity(LocationDto dto);

    LocationDto toDto(Location location);

    List<LocationDto> toDtoList(List<Location> locations);

}