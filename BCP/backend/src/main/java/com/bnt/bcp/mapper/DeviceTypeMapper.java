package com.bnt.bcp.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

import com.bnt.bcp.dto.DeviceTypeDto;
import com.bnt.bcp.entity.DeviceType;

import java.util.List;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface DeviceTypeMapper {

    DeviceTypeMapper INSTANCE = Mappers.getMapper(DeviceTypeMapper.class);

    DeviceType toEntity(DeviceTypeDto dto);
    DeviceTypeDto toDto(DeviceType deviceType);
    List<DeviceTypeDto> toDtoList(List<DeviceType> entityList);
}
