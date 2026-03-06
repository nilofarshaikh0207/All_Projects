package com.rental.divine_costume.dto.responsedto;

import com.rental.divine_costume.entity.items.StatusEnum;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CostumeReportResponseDto {
    
    private Long costumeId;
    private Long variantId;
    private String variantDescription;
    private Long categoryId;
    private String categoryName;
    
    // Costume Details
    private String size;
    private Integer serialNumber;
    private BigDecimal costPrice;
    private BigDecimal rentalPrice;
    private BigDecimal deposit;
    
    // Status
    private StatusEnum status;
    private Boolean isDeleted;

    // Parts
    private Integer noOfPieces;
    private java.util.List<String> partNames;
}
