package com.rental.divine_costume.dto.responsedto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VariantSummaryDto {
    private Long variantId;
    private String variantDescription;
    private String categoryName;
    private Integer totalCostumes;
    private Integer availableCount;
    private Integer rentedCount;
    private Double utilizationPercentage;
}
