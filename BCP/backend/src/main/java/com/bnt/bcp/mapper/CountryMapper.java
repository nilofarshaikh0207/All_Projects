package com.bnt.bcp.mapper;

import java.util.List;

import com.bnt.bcp.util.TypeConverter;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

import com.bnt.bcp.dto.CountryDto;
import com.bnt.bcp.entity.Country;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE, uses = TypeConverter.class)
public interface CountryMapper {

    CountryMapper INSTANCE = Mappers.getMapper(CountryMapper.class);

    Country toEntity(CountryDto dto);

    List<CountryDto> toDtoList(List<Country> entityList);
}
