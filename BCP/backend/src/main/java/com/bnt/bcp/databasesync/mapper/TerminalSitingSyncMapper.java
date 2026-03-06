package com.bnt.bcp.databasesync.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

import com.bnt.bcp.dto.TerminalSitingDto;
import com.bnt.bcp.entity.TerminalSiting;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface TerminalSitingSyncMapper {

    TerminalSitingSyncMapper INSTANCE = Mappers.getMapper(TerminalSitingSyncMapper.class);

    TerminalSitingDto toDto(TerminalSiting terminalSiting);
}

