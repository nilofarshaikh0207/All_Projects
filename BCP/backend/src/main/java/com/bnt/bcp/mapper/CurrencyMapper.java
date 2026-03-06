package com.bnt.bcp.mapper;

import java.util.List;

import com.bnt.bcp.util.TypeConverter;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

import com.bnt.bcp.dto.CurrencyDto;
import com.bnt.bcp.entity.Currency;


@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE, uses = TypeConverter.class)
public interface CurrencyMapper {

    CurrencyMapper INSTANCE = Mappers.getMapper(CurrencyMapper.class);

    Currency toEntity(CurrencyDto currencyDto);

    List<CurrencyDto> toDtoList(List<Currency> currencyList);

}
