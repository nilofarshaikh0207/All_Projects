package com.bnt.bcp.mapper;

import com.bnt.bcp.dto.LocationDetailDto;
import com.bnt.bcp.entity.LocationDetail;
import com.bnt.bcp.util.TypeConverter;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE, uses = TypeConverter.class)
public interface LocationDetailMapper {

    LocationDetailMapper INSTANCE = Mappers.getMapper(LocationDetailMapper.class);

    LocationDetail toEntity(LocationDetailDto dto);

    LocationDetailDto toDto(LocationDetail locationDetail);

    List<LocationDetailDto> toDtoList(List<LocationDetail> locationDetails);
}
