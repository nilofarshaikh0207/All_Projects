package com.bnt.dataclient.mapper;

import com.bnt.dataclient.dto.MerchantProfileSyncDto;
import com.bnt.dataclient.entity.MerchantProfile;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

@Mapper(
        componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.IGNORE
)
public interface MerchantProfileMapper {

    @Mapping(target = "categoryCode", source = "category")
    @Mapping(target = "merchant", ignore = true)
    @Mapping(target = "id", ignore = true)
    MerchantProfile toEntity(MerchantProfileSyncDto dto);
}

