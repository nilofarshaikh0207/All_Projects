package com.bnt.bcp.databasesync.mapper;

import com.bnt.bcp.util.TypeConverter;
import org.mapstruct.*;
import org.mapstruct.factory.Mappers;

import com.bnt.bcp.databasesync.dto.CountrySyncDto;
import com.bnt.bcp.entity.Country;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE, uses = TypeConverter.class)
public interface CountrySyncMapper {

    CountrySyncMapper INSTANCE = Mappers.getMapper(CountrySyncMapper.class);

    CountrySyncDto toDto(Country country);

}
