package com.rental.divine_costume.mapper;

import com.rental.divine_costume.dto.requestdto.CostumeVariantPartsDto;
import com.rental.divine_costume.entity.items.CostumeVariant;
import com.rental.divine_costume.entity.items.CostumeVariantParts;
import org.mapstruct.*;

/**
 * MapStruct mapper for CostumeVariantParts entity and CostumeVariantPartsDto
 */
@Mapper(componentModel = "spring")
public interface CostumeVariantPartsMapper {
    
    /**
     * Convert CostumeVariantPartsDto to CostumeVariantParts entity
     */
    @Mapping(target = "costumeVariant", expression = "java(toCostumeVariant(dto.getCostumeVariantId()))")
    CostumeVariantParts toEntity(CostumeVariantPartsDto dto);
    
    /**
     * Convert CostumeVariantParts entity to CostumeVariantPartsDto
     */
    @Mapping(source = "costumeVariant.id", target = "costumeVariantId")
    CostumeVariantPartsDto toDto(CostumeVariantParts entity);
    
    /**
     * Update existing CostumeVariantParts entity from CostumeVariantPartsDto
     */
    @Mapping(target = "costumeVariant", expression = "java(toCostumeVariant(dto.getCostumeVariantId()))")
    @Mapping(target = "id", ignore = true)
    void updateEntityFromDto(CostumeVariantPartsDto dto, @MappingTarget CostumeVariantParts entity);
    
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
