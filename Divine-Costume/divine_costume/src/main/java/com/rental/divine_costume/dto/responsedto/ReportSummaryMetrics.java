package com.rental.divine_costume.dto.responsedto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReportSummaryMetrics {
    private Integer totalCostumes;
    private Integer availableCount;
    private Integer rentedCount;
    private Double availablePercentage;
    private Double rentedPercentage;
    private Integer totalCategories;
    private Integer totalVariants;
    private Double avgCostPrice;
    private Double avgRentalPrice;
    private Double utilizationPercentage;
    
    // Distributions
    private java.util.Map<String, Long> statusDistribution;
    private java.util.Map<Integer, Long> pieceDistribution;
    private Long deletedCount;
    private Long activeCount;
}
