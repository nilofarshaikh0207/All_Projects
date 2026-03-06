package com.bnt.bcp.databasesync.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

import com.bnt.bcp.dto.TerminalTypeDto;
import com.bnt.bcp.entity.TerminalTypeEntity;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface TerminalTypeSyncMapper {

    TerminalTypeSyncMapper INSTANCE = Mappers.getMapper(TerminalTypeSyncMapper.class);

    TerminalTypeDto toDto(TerminalTypeEntity terminalType);
}

