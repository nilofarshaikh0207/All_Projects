package com.bnt.dataclient.mapper;

import com.bnt.dataclient.dto.InstitutionDetailDto;
import com.bnt.dataclient.entity.InstitutionDetail;
import com.bnt.dataclient.util.TypeConverter;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

@Mapper(
        componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.IGNORE,
        uses = TypeConverter.class
)
public interface InstitutionDetailMapper {

    InstitutionDetailMapper INSTANCE = Mappers.getMapper(InstitutionDetailMapper.class);

    InstitutionDetail toEntity(InstitutionDetailDto dto);
}

