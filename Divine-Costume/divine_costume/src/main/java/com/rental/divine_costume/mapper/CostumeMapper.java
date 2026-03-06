package com.rental.divine_costume.mapper;

import com.rental.divine_costume.dto.requestdto.CostumeDto;
import com.rental.divine_costume.entity.items.Costume;
import com.rental.divine_costume.entity.items.CostumeVariant;
import org.mapstruct.*;

/**
 * MapStruct mapper for Costume entity and CostumeDto
 */
@Mapper(componentModel = "spring")
public interface CostumeMapper {
    
    /**
     * Convert CostumeDto to Costume entity
     */
    @Mapping(target = "costumeVariant", expression = "java(toCostumeVariant(dto.getCostumeVariantId()))")
//    @Mapping(target = "items", ignore = true)
    Costume toEntity(CostumeDto dto);
    
    /**
     * Convert Costume entity to CostumeDto
     */
    @Mapping(source = "costumeVariant.id", target = "costumeVariantId")
    CostumeDto toDto(Costume entity);
    
    /**
     * Update existing Costume entity from CostumeDto
     */
    @Mapping(target = "costumeVariant", expression = "java(toCostumeVariant(dto.getCostumeVariantId()))")
//    @Mapping(target = "items", ignore = true)
    @Mapping(target = "id", ignore = true)
    void updateEntityFromDto(CostumeDto dto, @MappingTarget Costume entity);
    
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
