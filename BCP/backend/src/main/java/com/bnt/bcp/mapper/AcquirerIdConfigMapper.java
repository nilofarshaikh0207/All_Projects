package com.bnt.bcp.mapper;

import java.util.List;

import com.bnt.bcp.util.TypeConverter;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

import com.bnt.bcp.dto.AcquirerIdConfigDto;
import com.bnt.bcp.entity.AcquirerIdConfig;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE, uses = TypeConverter.class)
public interface AcquirerIdConfigMapper {

    AcquirerIdConfigMapper INSTANCE = Mappers.getMapper(AcquirerIdConfigMapper.class);
    
    AcquirerIdConfig toEntity(AcquirerIdConfigDto acquirerIdConfigDto);

    AcquirerIdConfigDto toDto(AcquirerIdConfig acquirerIdConfig);

    List<AcquirerIdConfigDto> toDtoList (List<AcquirerIdConfig> acquirerIdConfigList);

}

