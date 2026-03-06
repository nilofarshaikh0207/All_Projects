package com.bnt.bcp.databasesync.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

import com.bnt.bcp.databasesync.dto.AcquirerMappingSyncDto;
import com.bnt.bcp.entity.AcquirerMapping;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface AcquirerMappingSyncMapper {

    AcquirerMappingSyncMapper INSTANCE = Mappers.getMapper(AcquirerMappingSyncMapper.class);

    AcquirerMappingSyncDto toDto(AcquirerMapping acquirerMapping);
}
