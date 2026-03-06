package com.bnt.dataclient.mapper;

import com.bnt.dataclient.dto.DeviceSyncDto;
import com.bnt.dataclient.entity.Device;
import com.bnt.dataclient.util.TypeConverter;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

@Mapper(
        componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.IGNORE,
        uses = TypeConverter.class
)
public interface DeviceMapper {

    DeviceMapper INSTANCE = Mappers.getMapper(DeviceMapper.class);

    Device toEntity(DeviceSyncDto dto);
}

