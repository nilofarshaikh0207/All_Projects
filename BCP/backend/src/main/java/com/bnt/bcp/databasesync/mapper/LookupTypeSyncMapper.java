package com.bnt.bcp.databasesync.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

import com.bnt.bcp.databasesync.dto.LookupTypeDto;
import com.bnt.bcp.entity.LookupType;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface LookupTypeSyncMapper {

    LookupTypeSyncMapper INSTANCE = Mappers.getMapper(LookupTypeSyncMapper.class);

    LookupTypeDto toDto(LookupType lookupType);
}

