package com.bnt.bcp.mapper;


import com.bnt.bcp.dto.TerminalOptionDto;
import com.bnt.bcp.entity.TerminalOption;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface TerminalOptionMapper {

    TerminalOptionDto toDto(TerminalOption entity);

    TerminalOption toEntity(TerminalOptionDto dto);
}
