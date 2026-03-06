package com.bnt.bcp.databasesync.mapper;

import com.bnt.bcp.util.TypeConverter;
import org.mapstruct.*;
import org.mapstruct.factory.Mappers;

import com.bnt.bcp.databasesync.dto.CurrencySyncDto;
import com.bnt.bcp.entity.Currency;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE, uses = TypeConverter.class)
public interface CurrencySyncMapper {

    CurrencySyncMapper INSTANCE = Mappers.getMapper(CurrencySyncMapper.class);

    CurrencySyncDto toDto(Currency value);

}
