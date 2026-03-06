package com.bnt.dataclient.mapper;

import com.bnt.dataclient.dto.AcquirerMappingSyncDto;
import com.bnt.dataclient.entity.AcquirerMapping;
import com.bnt.dataclient.util.TypeConverter;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

@Mapper(
        componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.IGNORE,
        uses = TypeConverter.class
)
public interface AcquirerMappingMapper {

    AcquirerMappingMapper INSTANCE = Mappers.getMapper(AcquirerMappingMapper.class);

    AcquirerMapping toEntity(AcquirerMappingSyncDto dto);
}
