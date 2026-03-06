package com.bnt.dataclient.mapper;

import com.bnt.dataclient.dto.LookupTypeDto;
import com.bnt.dataclient.entity.LookupType;
import com.bnt.dataclient.util.TypeConverter;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

@Mapper(
        componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.IGNORE,
        uses = TypeConverter.class
)
public interface LookupTypeMapper {

    LookupTypeMapper INSTANCE = Mappers.getMapper(LookupTypeMapper.class);

    LookupType toEntity(LookupTypeDto dto);
}
