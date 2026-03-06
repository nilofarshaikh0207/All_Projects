package com.rental.divine_costume.mapper;

import com.rental.divine_costume.dto.requestdto.CategoryDto;
import com.rental.divine_costume.entity.items.Category;
import org.mapstruct.*;

@Mapper(componentModel = "spring")
public interface CategoryMapper {

    @Mapping(target = "variants", ignore = true)
    Category toEntity(CategoryDto dto);

    CategoryDto toDto(Category entity);

    @Mapping(target = "variants", ignore = true)
    @Mapping(target = "id", ignore = true)
    void updateEntityFromDto(CategoryDto dto, @MappingTarget Category entity);
}
