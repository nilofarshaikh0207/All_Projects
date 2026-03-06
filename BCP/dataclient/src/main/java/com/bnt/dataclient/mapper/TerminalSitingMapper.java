package com.bnt.dataclient.mapper;

import com.bnt.dataclient.dto.TerminalSitingDto;
import com.bnt.dataclient.entity.TerminalSiting;
import com.bnt.dataclient.util.TypeConverter;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

@Mapper(
        componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.IGNORE,
        uses = TypeConverter.class
)
public interface TerminalSitingMapper {

    TerminalSitingMapper INSTANCE = Mappers.getMapper(TerminalSitingMapper.class);

    TerminalSiting toEntity(TerminalSitingDto dto);
}
