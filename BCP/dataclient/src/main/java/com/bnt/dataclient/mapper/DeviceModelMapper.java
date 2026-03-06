package com.bnt.dataclient.mapper;

import com.bnt.dataclient.dto.DeviceModelDto;
import com.bnt.dataclient.entity.DeviceModel;
import com.bnt.dataclient.util.TypeConverter;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

@Mapper(
        componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.IGNORE,
        uses = TypeConverter.class
)
public interface DeviceModelMapper {

    DeviceModelMapper INSTANCE = Mappers.getMapper(DeviceModelMapper.class);

    DeviceModel toEntity(DeviceModelDto dto);
}
