package com.bnt.bcp.mapper;

import java.util.List;

import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

import com.bnt.bcp.dto.MerchantDto;
import com.bnt.bcp.entity.Merchant;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE, uses = { AtmOptionMapper.class })
public interface MerchantMapper {

    MerchantMapper INSTANCE = Mappers.getMapper(MerchantMapper.class);

    Merchant toEntity(MerchantDto merchantDto);
    
    MerchantDto toDto(Merchant merchant);

    List<MerchantDto> toDtoList(List<Merchant> merchantList);

}
