package com.bnt.bcp.mapper;

import java.util.List;

import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

import com.bnt.bcp.dto.AtmOptionDto;
import com.bnt.bcp.entity.AtmOptionEntity;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface AtmOptionMapper {

    AtmOptionMapper INSTANCE = Mappers.getMapper(AtmOptionMapper.class);

    AtmOptionDto toDto(AtmOptionEntity entity);

    AtmOptionEntity toEntity(AtmOptionDto dto);

    List<AtmOptionDto> toDtoList(List<AtmOptionEntity> entityList);

}
