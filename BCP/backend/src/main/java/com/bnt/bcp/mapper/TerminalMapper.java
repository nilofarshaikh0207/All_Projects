package com.bnt.bcp.mapper;

import com.bnt.bcp.dto.TerminalDto;
import com.bnt.bcp.entity.Terminal;
import com.bnt.bcp.util.TypeConverter;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring", uses = TypeConverter.class)
public interface TerminalMapper {

    @Mapping(target = "institutionGroup", ignore = true)
    @Mapping(target = "addressDetail.country", ignore = true)
    TerminalDto toDto(Terminal entity);

    @Mapping(target = "institutionGroup", ignore = true)
    @Mapping(target = "addressDetail.country", ignore = true)
    Terminal toEntity(TerminalDto terminalDto);
}