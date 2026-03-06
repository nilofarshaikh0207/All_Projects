package com.bnt.dataclient.mapper;

import com.bnt.dataclient.dto.DetailSyncDto;
import com.bnt.dataclient.entity.MerchantInstitutionDetail;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

@Mapper(
        componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.IGNORE
)
public interface MerchantInstitutionDetailMapper {

    @Mapping(target = "country", ignore = true)
    @Mapping(target = "countryState", ignore = true)
    @Mapping(target = "merchantInstitution", ignore = true)
    @Mapping(target = "id", ignore = true)
    MerchantInstitutionDetail toEntity(DetailSyncDto dto);

}

