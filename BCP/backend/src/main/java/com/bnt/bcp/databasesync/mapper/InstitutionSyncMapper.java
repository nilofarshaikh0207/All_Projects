package com.bnt.bcp.databasesync.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;

import com.bnt.bcp.databasesync.dto.InstitutionDto;
import com.bnt.bcp.entity.Institution;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface InstitutionSyncMapper {
    InstitutionSyncMapper INSTANCE = org.mapstruct.factory.Mappers.getMapper(InstitutionSyncMapper.class);
    InstitutionDto toDto(Institution institution);
}
