package com.bnt.bcp.databasesync.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

import com.bnt.bcp.databasesync.dto.DeviceModelConfigurationDto;
import com.bnt.bcp.entity.DeviceModelConfiguration;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface DeviceModelConfigurationSyncMapper {

    DeviceModelConfigurationSyncMapper INSTANCE = Mappers.getMapper(DeviceModelConfigurationSyncMapper.class);

    DeviceModelConfigurationDto toDto(DeviceModelConfiguration deviceModelConfiguration);
}
