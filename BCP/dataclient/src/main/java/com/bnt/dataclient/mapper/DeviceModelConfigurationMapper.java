package com.bnt.dataclient.mapper;

import com.bnt.dataclient.dto.DeviceModelConfigurationDto;
import com.bnt.dataclient.entity.DeviceModelConfiguration;
import com.bnt.dataclient.util.TypeConverter;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

@Mapper(
        componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.IGNORE,
        uses = TypeConverter.class
)
public interface DeviceModelConfigurationMapper {

    DeviceModelConfigurationMapper INSTANCE = Mappers.getMapper(DeviceModelConfigurationMapper.class);

    DeviceModelConfiguration toEntity(DeviceModelConfigurationDto dto);
}
