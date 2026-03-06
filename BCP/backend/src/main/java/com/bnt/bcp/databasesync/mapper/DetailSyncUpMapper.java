package com.bnt.bcp.databasesync.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

import com.bnt.bcp.databasesync.dto.DetailSyncDto;
import com.bnt.bcp.entity.MerchantDetail;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface DetailSyncUpMapper {
    DetailSyncUpMapper INSTANCE = Mappers.getMapper(DetailSyncUpMapper.class);
    DetailSyncDto toDto(MerchantDetail merchantDetail);
}