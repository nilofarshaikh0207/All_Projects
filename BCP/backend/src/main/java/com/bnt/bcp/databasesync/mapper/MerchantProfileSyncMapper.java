package com.bnt.bcp.databasesync.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import com.bnt.bcp.databasesync.dto.MerchantProfileSyncDto;
import com.bnt.bcp.entity.MerchantProfile;

@Mapper(componentModel = "spring")
public interface MerchantProfileSyncMapper {
    MerchantProfileSyncMapper INSTANCE = Mappers.getMapper(MerchantProfileSyncMapper.class);
    @Mapping(target = "category", source = "categoryCode")
    MerchantProfileSyncDto toDto(MerchantProfile merchantProfile);
}
