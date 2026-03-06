package com.bnt.bcp.databasesync.mapper;

import org.mapstruct.*;
import org.mapstruct.factory.Mappers;

import com.bnt.bcp.databasesync.dto.MerchantGroupSyncDto;
import com.bnt.bcp.entity.MerchantInstitution;

@Mapper(componentModel = "spring",unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface MerchantGroupSyncMapper {

    MerchantGroupSyncMapper INSTANCE = Mappers.getMapper(MerchantGroupSyncMapper.class);

    @Mapping(target = "institutionId", ignore = true)
    @Mapping(target = "acquirerId", ignore = true)
    @Mapping(target = "merchantInstitutionDetail.countryId", ignore = true)
    @Mapping(target = "merchantInstitutionDetail.state", ignore = true)
    MerchantGroupSyncDto toDto(MerchantInstitution entity);
}

