package com.bnt.dataclient.mapper;

import com.bnt.dataclient.dto.LookupValueDto;
import com.bnt.dataclient.entity.LookupValue;
import com.bnt.dataclient.util.TypeConverter;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

@Mapper(
        componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.IGNORE,
        uses = TypeConverter.class
)
public interface LookupValueMapper {

    LookupValueMapper INSTANCE = Mappers.getMapper(LookupValueMapper.class);

    LookupValue toEntity(LookupValueDto dto);
}
