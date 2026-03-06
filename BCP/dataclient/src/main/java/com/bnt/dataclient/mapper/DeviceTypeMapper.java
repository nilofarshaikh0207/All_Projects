package com.bnt.dataclient.mapper;

import com.bnt.dataclient.dto.DeviceTypeSyncDto;
import com.bnt.dataclient.entity.DeviceType;
import com.bnt.dataclient.util.TypeConverter;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

@Mapper(
        componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.IGNORE,
        uses = TypeConverter.class
)
public interface DeviceTypeMapper {

    DeviceTypeMapper INSTANCE = Mappers.getMapper(DeviceTypeMapper.class);

    DeviceType toEntity(DeviceTypeSyncDto dto);
}

