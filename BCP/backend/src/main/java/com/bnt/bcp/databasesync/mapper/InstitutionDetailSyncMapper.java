package com.bnt.bcp.databasesync.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

import com.bnt.bcp.databasesync.dto.InstitutionDetailDto;
import com.bnt.bcp.entity.InstitutionDetail;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface InstitutionDetailSyncMapper {
    InstitutionDetailSyncMapper INSTANCE = Mappers.getMapper(InstitutionDetailSyncMapper.class);

    InstitutionDetailDto toDto(InstitutionDetail institutionDetail);
}
