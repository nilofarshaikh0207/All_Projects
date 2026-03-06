package com.rental.divine_costume.dto.requestdto;

import lombok.*;
import java.util.List;

/**
 * Parent DTO for receiving and processing all item-related data in a single request.
 * This DTO includes all entity DTOs as nested objects/lists.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ItemRequestDto {
    
    // Category information
    private CategoryDto category;
    
    // Costume variant information
    private CostumeVariantDto costumeVariant;
    
    // Costume information (can be a list if multiple costumes are being created)
    private List<CostumeDto> costumes;
    
    // Costume parts information
    private List<CostumePartsDto> costumeParts;
    
    // Costume variant parts information
    private List<CostumeVariantPartsDto> costumeVariantParts;
    
    // Costume variant images
    private List<CostumeVariantImageDto> costumeVariantImages;
}
