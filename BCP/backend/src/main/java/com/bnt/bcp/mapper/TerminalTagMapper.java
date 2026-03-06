package com.bnt.bcp.mapper;

import com.bnt.bcp.dto.TerminalTagDto;
import com.bnt.bcp.entity.TerminalTag;
import com.bnt.bcp.util.TypeConverter;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE,
    implementationName = "TerminalTagDomainMapperImpl", uses = TypeConverter.class
)
public interface TerminalTagMapper {

    TerminalTagDto toDto(TerminalTag entity);

    TerminalTag toEntity(TerminalTagDto dto);
}
