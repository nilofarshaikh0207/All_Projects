package com.bnt.dataclient.mapper;

import com.bnt.dataclient.dto.MerchantGroupSyncDto;
import com.bnt.dataclient.entity.MerchantInstitution;
import com.bnt.dataclient.util.TypeConverter;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

@Mapper(
        componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.IGNORE,
        uses = TypeConverter.class
)
public interface MerchantInstitutionMapper {

    MerchantInstitutionMapper INSTANCE = Mappers.getMapper(MerchantInstitutionMapper.class);

    MerchantInstitution toEntity(MerchantGroupSyncDto dto);
}
