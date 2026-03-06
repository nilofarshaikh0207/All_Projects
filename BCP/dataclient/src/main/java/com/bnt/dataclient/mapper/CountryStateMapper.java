package com.bnt.dataclient.mapper;

import com.bnt.dataclient.dto.StateDto;
import com.bnt.dataclient.entity.CountryState;
import com.bnt.dataclient.util.TypeConverter;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

@Mapper(
        componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.IGNORE,
        uses = TypeConverter.class
)
public interface CountryStateMapper {

    CountryStateMapper INSTANCE = Mappers.getMapper(CountryStateMapper.class);

    CountryState toEntity(StateDto dto);
}
