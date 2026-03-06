package com.bnt.dataclient.mapper;

import com.bnt.dataclient.dto.TerminalTypeDto;
import com.bnt.dataclient.entity.TerminalTypeEntity;
import com.bnt.dataclient.util.TypeConverter;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

@Mapper(
        componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.IGNORE,
        uses = TypeConverter.class
)
public interface TerminalTypeMapper {

    TerminalTypeMapper INSTANCE = Mappers.getMapper(TerminalTypeMapper.class);

    TerminalTypeEntity toEntity(TerminalTypeDto dto);
}
