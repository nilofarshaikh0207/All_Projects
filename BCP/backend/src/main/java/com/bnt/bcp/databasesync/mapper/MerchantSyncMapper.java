package com.bnt.bcp.databasesync.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.factory.Mappers;

import com.bnt.bcp.databasesync.dto.MerchantSyncDto;
import com.bnt.bcp.entity.Merchant;

@Mapper(componentModel = "spring", uses = {DetailSyncUpMapper.class, MerchantProfileSyncMapper.class})
public interface MerchantSyncMapper {
    MerchantSyncMapper INSTANCE = Mappers.getMapper(MerchantSyncMapper.class);
    MerchantSyncDto toDto(Merchant merchant);
}

