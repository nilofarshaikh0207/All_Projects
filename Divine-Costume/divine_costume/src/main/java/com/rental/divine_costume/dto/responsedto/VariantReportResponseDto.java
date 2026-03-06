package com.rental.divine_costume.dto.responsedto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VariantReportResponseDto {
    
    private Long variantId;
    private String variantDescription;
    private Long categoryId;
    private String categoryName;
    
    // Counts
    private Long costumeCount;
    
    // Variant Details for Filtering
    private Integer noOfPieces;
    private String primaryColor;
    private String secondaryColor;
    private String tertiaryColor;
    private String style;
    
    // Status
    private Boolean isActive;
    private Boolean isDeleted;
}
