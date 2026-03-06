package com.bnt.bcp.mapper;

import com.bnt.bcp.dto.TerminalAddressDetailDto;
import com.bnt.bcp.entity.TerminalAddressDetail;
import com.bnt.bcp.util.TypeConverter;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE, uses = TypeConverter.class)
public interface TerminalAddressDetailMapper {

    @Mapping(target = "country", ignore = true)
    TerminalAddressDetailDto toDto(TerminalAddressDetail entity);

    @Mapping(target = "country", ignore = true)
    TerminalAddressDetail toEntity(TerminalAddressDetailDto terminalAddressDetailDto);
}