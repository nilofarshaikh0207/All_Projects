package com.bnt.bcp.databasesync.mapper;

import com.bnt.bcp.util.TypeConverter;
import org.mapstruct.*;
import org.mapstruct.factory.Mappers;

import com.bnt.bcp.databasesync.dto.AcquirerIdConfigSyncDto;
import com.bnt.bcp.entity.AcquirerIdConfig;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE, uses = TypeConverter.class)
public interface AcquirerIdConfigSyncMapper {

    AcquirerIdConfigSyncMapper INSTANCE = Mappers.getMapper(AcquirerIdConfigSyncMapper.class);

    AcquirerIdConfigSyncDto toDto(AcquirerIdConfig acquirerIdConfig);

}
