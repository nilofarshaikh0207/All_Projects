package com.bnt.bcp.databasesync.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;

import com.bnt.bcp.databasesync.dto.DeviceModelDto;
import com.bnt.bcp.entity.DeviceModel;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface DeviceModelSyncMapper {

    DeviceModelSyncMapper INSTANCE = org.mapstruct.factory.Mappers.getMapper(DeviceModelSyncMapper.class);

    DeviceModelDto toDto(DeviceModel deviceModel);
}
