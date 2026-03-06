package com.bnt.dataclient.mapper;

import com.bnt.dataclient.dto.AcquirerIdConfigSyncDto;
import com.bnt.dataclient.entity.AcquirerIdConfig;
import com.bnt.dataclient.util.TypeConverter;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

@Mapper(
        componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.IGNORE,
        uses = TypeConverter.class
)
public interface AcquirerIdConfigMapper {

    AcquirerIdConfigMapper INSTANCE = Mappers.getMapper(AcquirerIdConfigMapper.class);

    AcquirerIdConfig toEntity(AcquirerIdConfigSyncDto dto);
}
