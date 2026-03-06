package com.example.toastMasters.mapper;

import com.example.toastMasters.dto.GemOfMonthResponseDTO;
import com.example.toastMasters.entity.GemOfMonth;
import org.mapstruct.Mapper;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring")
public interface GemOfMonthMapper {

    GemOfMonthMapper INSTANCE = Mappers.getMapper(GemOfMonthMapper.class);

    GemOfMonthResponseDTO toDTO(GemOfMonth entity);

    GemOfMonth toEntity(GemOfMonthResponseDTO dto);

    List<GemOfMonthResponseDTO> toDTOList(List<GemOfMonth> entities);

    List<GemOfMonth> toEntityList(List<GemOfMonthResponseDTO> dtos);
}
