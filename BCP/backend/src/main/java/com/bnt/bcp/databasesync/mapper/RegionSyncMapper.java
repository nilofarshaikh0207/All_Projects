package com.bnt.bcp.databasesync.mapper;

import com.bnt.bcp.util.TypeConverter;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

import com.bnt.bcp.dto.RegionDto;
import com.bnt.bcp.entity.Region;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE, uses = TypeConverter.class)
public interface RegionSyncMapper {
    RegionSyncMapper INSTANCE = Mappers.getMapper(RegionSyncMapper.class);
    RegionDto toDto(Region region);
}
