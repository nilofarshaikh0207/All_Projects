package com.bnt.bcp.databasesync.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

import com.bnt.bcp.databasesync.dto.LookupValueDto;
import com.bnt.bcp.entity.LookupValue;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface LookupValueSyncMapper {

    LookupValueSyncMapper INSTANCE = Mappers.getMapper(LookupValueSyncMapper.class);

    LookupValueDto toDto(LookupValue LookupValue);
}

