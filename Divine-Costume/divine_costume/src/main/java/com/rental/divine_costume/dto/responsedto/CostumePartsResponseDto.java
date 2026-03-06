package com.rental.divine_costume.dto.responsedto;

import com.rental.divine_costume.entity.items.StatusEnum;
import lombok.*;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CostumePartsResponseDto {
    private Long id;
    private Long costumeId;
    private Long costumeVariantPartsId;
    private String partName; // from VariantCostumeParts
    private BigDecimal costPrice;
    private BigDecimal rentalPrice;
    private BigDecimal deposit;
    private StatusEnum status;
    private Boolean isDeleted;
}
