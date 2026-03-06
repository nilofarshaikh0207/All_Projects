package com.rental.divine_costume.mapper;

import com.rental.divine_costume.dto.requestdto.CostumePartsDto;
import com.rental.divine_costume.entity.items.Costume;
import com.rental.divine_costume.entity.items.CostumeParts;
import com.rental.divine_costume.entity.items.CostumeVariantParts;
import org.mapstruct.*;

/**
 * MapStruct mapper for CostumeParts entity and CostumePartsDto
 */
@Mapper(componentModel = "spring")
public interface CostumePartsMapper {
    
    /**
     * Convert CostumePartsDto to CostumeParts entity
     */
    @Mapping(target = "costume", expression = "java(toCostume(dto.getCostumeId()))")
    @Mapping(target = "costumeVariantParts", expression = "java(toCostumeVariantParts(dto.getCostumeVariantPartsId()))")
    CostumeParts toEntity(CostumePartsDto dto);
    
    /**
     * Convert CostumeParts entity to CostumePartsDto
     */
    @Mapping(source = "costume.id", target = "costumeId")
    @Mapping(source = "costumeVariantParts.id", target = "costumeVariantPartsId")
    CostumePartsDto toDto(CostumeParts entity);
    
    /**
     * Update existing CostumeParts entity from CostumePartsDto
     */
    @Mapping(target = "costume", expression = "java(toCostume(dto.getCostumeId()))")
    @Mapping(target = "costumeVariantParts", expression = "java(toCostumeVariantParts(dto.getCostumeVariantPartsId()))")
    @Mapping(target = "id", ignore = true)
    void updateEntityFromDto(CostumePartsDto dto, @MappingTarget CostumeParts entity);
    
    /**
     * Helper method to create Costume reference from ID
     */
    default Costume toCostume(Long costumeId) {
        if (costumeId == null) return null;
        Costume costume = new Costume();
        costume.setId(costumeId);
        return costume;
    }
    
    /**
     * Helper method to create CostumeVariantParts reference from ID
     */
    default CostumeVariantParts toCostumeVariantParts(Long variantPartsId) {
        if (variantPartsId == null) return null;
        CostumeVariantParts parts = new CostumeVariantParts();
        parts.setId(variantPartsId);
        return parts;
    }
}
