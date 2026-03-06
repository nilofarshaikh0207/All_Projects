package com.bnt.bcp.databasesync.mapper;

import com.bnt.bcp.mapper.TerminalMapper;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

import com.bnt.bcp.databasesync.dto.DeviceSyncDto;
import com.bnt.bcp.entity.Device;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE, uses = TerminalMapper.class)
public interface DeviceSyncMapper {

    DeviceSyncMapper INSTANCE = Mappers.getMapper(DeviceSyncMapper.class);

    @Mapping(target = "locationId", source = "location")
    @Mapping(target = "merchantId", source = "merchant")
    @Mapping(target = "deviceType", source = "type")
    DeviceSyncDto toDto(Device device);
}
