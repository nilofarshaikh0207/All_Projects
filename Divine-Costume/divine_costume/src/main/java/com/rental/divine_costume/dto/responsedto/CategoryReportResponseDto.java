package com.rental.divine_costume.dto.responsedto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CategoryReportResponseDto {
    
    private Long categoryId;
    private String categoryName;
    private String shortCode;
    
    // Counts
    private Long totalCount;
    private Long activeCount;
    private Long inactiveCount;
    
    // Status
    private Boolean isActive;
    private Boolean isDeleted;
}
