package com.bnt.dataclient.mapper;

import com.bnt.dataclient.dto.DetailSyncDto;
import com.bnt.dataclient.entity.MerchantDetail;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

@Mapper(
        componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.IGNORE
)
public interface MerchantDetailMapper {

    @Mapping(target = "webSite", source = "website")
    @Mapping(target = "country", ignore = true)
    @Mapping(target = "countryState", ignore = true)
    @Mapping(target = "merchant", ignore = true)
    @Mapping(target = "id", ignore = true)
    MerchantDetail toEntity(DetailSyncDto dto);
}

