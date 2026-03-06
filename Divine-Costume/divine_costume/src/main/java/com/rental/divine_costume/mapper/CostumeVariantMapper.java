package com.rental.divine_costume.mapper;

import com.rental.divine_costume.dto.requestdto.CostumeVariantDto;
import com.rental.divine_costume.entity.items.Category;
import com.rental.divine_costume.entity.items.CostumeVariant;
import org.mapstruct.*;

/**
 * MapStruct mapper for CostumeVariant entity and CostumeVariantDto
 */
@Mapper(componentModel = "spring")
public interface CostumeVariantMapper {
    
    /**
     * Convert CostumeVariantDto to CostumeVariant entity
     */
    @Mapping(target = "category", expression = "java(toCategory(dto.getCategoryId()))")
    @Mapping(target = "images", ignore = true)
    @Mapping(target = "costumes", ignore = true)
    CostumeVariant toEntity(CostumeVariantDto dto);
    
    /**
     * Convert CostumeVariant entity to CostumeVariantDto
     */
    @Mapping(source = "category.id", target = "categoryId")
    CostumeVariantDto toDto(CostumeVariant entity);
    
    /**
     * Update existing CostumeVariant entity from CostumeVariantDto
     */
    @Mapping(target = "category", expression = "java(toCategory(dto.getCategoryId()))")
    @Mapping(target = "images", ignore = true)
    @Mapping(target = "costumes", ignore = true)
    @Mapping(target = "id", ignore = true)
    void updateEntityFromDto(CostumeVariantDto dto, @MappingTarget CostumeVariant entity);
    
    /**
     * Helper method to create Category reference from ID
     */
    default Category toCategory(Long categoryId) {
        if (categoryId == null) return null;
        Category category = new Category();
        category.setId(categoryId);
        return category;
    }
}
