package com.bnt.bcp.databasesync.mapper;

import com.bnt.bcp.util.TypeConverter;
import org.mapstruct.*;
import org.mapstruct.factory.Mappers;

import com.bnt.bcp.databasesync.dto.StateDto;
import com.bnt.bcp.entity.CountryState;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE, uses = TypeConverter.class)
public interface CountryStateSyncMapper {
    
    CountryStateSyncMapper INSTANCE = Mappers.getMapper(CountryStateSyncMapper.class);

    StateDto toDto(CountryState countryState);

} 