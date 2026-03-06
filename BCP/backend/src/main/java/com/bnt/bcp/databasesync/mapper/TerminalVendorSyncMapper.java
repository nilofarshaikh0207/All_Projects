package com.bnt.bcp.databasesync.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

import com.bnt.bcp.dto.TerminalVendorDto;
import com.bnt.bcp.entity.TerminalVendor;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface TerminalVendorSyncMapper {

    TerminalVendorSyncMapper INSTANCE = Mappers.getMapper(TerminalVendorSyncMapper.class);

    TerminalVendorDto toDto(TerminalVendor terminalVendor);
}
