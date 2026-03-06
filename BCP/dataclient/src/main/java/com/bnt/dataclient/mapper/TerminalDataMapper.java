package com.bnt.dataclient.mapper;

import com.bnt.dataclient.dto.DeviceSyncDto;
import com.bnt.dataclient.entity.TerminalData;
import com.bnt.dataclient.util.TypeConverter;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

@Mapper(
        componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.IGNORE,
        uses = TypeConverter.class
)
public interface TerminalDataMapper {

    TerminalDataMapper INSTANCE = Mappers.getMapper(TerminalDataMapper.class);

    TerminalData toEntity(DeviceSyncDto dto);
}
