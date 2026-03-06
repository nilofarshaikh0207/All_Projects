package com.bnt.bcp.databasesync.mapper;

import org.mapstruct.Mapper;

import com.bnt.bcp.dto.TerminalOptionDto;
import com.bnt.bcp.entity.TerminalOption;

@Mapper(componentModel = "spring")
public interface TerminalOptionSyncMapper {
    TerminalOptionDto toDto(TerminalOption terminalOption);
}
