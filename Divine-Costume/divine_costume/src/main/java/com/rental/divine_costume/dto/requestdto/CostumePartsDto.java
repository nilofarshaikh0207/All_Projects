package com.rental.divine_costume.dto.requestdto;

import com.rental.divine_costume.entity.items.StatusEnum;
import lombok.*;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CostumePartsDto {
    private Long id;
    private Long costumeId;
    private Long costumeVariantPartsId;
    private BigDecimal costPrice;
    private BigDecimal rentalPrice;
    private BigDecimal deposit;
    private StatusEnum status;
    private Boolean isDeleted;
}
