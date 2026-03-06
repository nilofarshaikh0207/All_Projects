package com.rental.divine_costume.mapper;

import com.rental.divine_costume.dto.requestdto.CostumeVariantImageDto;
import com.rental.divine_costume.entity.items.CostumeVariant;
import com.rental.divine_costume.entity.items.CostumeVariantImage;
import org.mapstruct.*;

/**
 * MapStruct mapper for CostumeVariantImage entity and CostumeVariantImageDto
 */
@Mapper(componentModel = "spring")
public interface CostumeVariantImageMapper {
    
    /**
     * Convert CostumeVariantImageDto to CostumeVariantImage entity
     */
    @Mapping(target = "costumeVariant", expression = "java(toCostumeVariant(dto.getCostumeVariantId()))")
    CostumeVariantImage toEntity(CostumeVariantImageDto dto);
    
    /**
     * Convert CostumeVariantImage entity to CostumeVariantImageDto
     */
    @Mapping(source = "costumeVariant.id", target = "costumeVariantId")
    CostumeVariantImageDto toDto(CostumeVariantImage entity);
    
    /**
     * Update existing CostumeVariantImage entity from CostumeVariantImageDto
     */
    @Mapping(target = "costumeVariant", expression = "java(toCostumeVariant(dto.getCostumeVariantId()))")
    @Mapping(target = "id", ignore = true)
    void updateEntityFromDto(CostumeVariantImageDto dto, @MappingTarget CostumeVariantImage entity);
    
    /**
     * Helper method to create CostumeVariant reference from ID
     */
    default CostumeVariant toCostumeVariant(Long costumeVariantId) {
        if (costumeVariantId == null) return null;
        CostumeVariant variant = new CostumeVariant();
        variant.setId(costumeVariantId);
        return variant;
    }
}
