package com.bnt.bcp.mapper;

import com.bnt.bcp.util.TypeConverter;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

import com.bnt.bcp.dto.CountryStateDto;
import com.bnt.bcp.entity.CountryState;

import java.util.List;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE, uses = TypeConverter.class)
public interface CountryStateMapper {

    CountryStateMapper INSTANCE = Mappers.getMapper(CountryStateMapper.class);

    CountryState toEntity(CountryStateDto stateDto);

    List<CountryStateDto> toDtoList(List<CountryState> stateList);

}

