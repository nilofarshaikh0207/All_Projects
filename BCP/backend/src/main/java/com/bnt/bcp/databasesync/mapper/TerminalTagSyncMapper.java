package com.bnt.bcp.databasesync.mapper;

import com.bnt.bcp.util.TypeConverter;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

import com.bnt.bcp.dto.TerminalTagDto;
import com.bnt.bcp.entity.TerminalTag;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE, uses = TypeConverter.class)
public interface TerminalTagSyncMapper {

    TerminalTagSyncMapper INSTANCE = Mappers.getMapper(TerminalTagSyncMapper.class);

    TerminalTagDto toDto(TerminalTag terminalTag);
}

