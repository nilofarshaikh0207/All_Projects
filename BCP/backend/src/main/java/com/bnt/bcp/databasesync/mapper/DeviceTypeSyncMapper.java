package com.bnt.bcp.databasesync.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

import com.bnt.bcp.databasesync.dto.DeviceTypeSyncDto;
import com.bnt.bcp.entity.DeviceType;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface DeviceTypeSyncMapper {

    DeviceTypeSyncMapper INSTANCE = Mappers.getMapper(DeviceTypeSyncMapper.class);

    DeviceTypeSyncDto toDto(DeviceType deviceType);
}
