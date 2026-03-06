package com.bnt.bcp.mapper;

import com.bnt.bcp.util.TypeConverter;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Mappings;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

import com.bnt.bcp.dto.RegionDto;
import com.bnt.bcp.entity.Region;

import java.util.List;

@Mapper(componentModel = "spring", uses = TypeConverter.class, unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface RegionMapper {

    RegionMapper INSTANCE = Mappers.getMapper(RegionMapper.class);

    @Mappings({
            @Mapping(target = "createdBy", ignore = true),
            @Mapping(target = "updatedBy", ignore = true),
            @Mapping(target = "createdOn", ignore = true),
            @Mapping(target = "updatedOn", ignore = true),
            @Mapping(target = "locked", expression = "java(dto.isLocked() ? '0' : '1')")
    })
    Region toEntity(RegionDto dto);

    @Mappings({
            @Mapping(target = "locked", expression = "java(entity.getLocked() != null && entity.getLocked() == '0')")
    })
    RegionDto toDto(Region entity);

    List<RegionDto> toDtoList(List<Region> entities);
}
