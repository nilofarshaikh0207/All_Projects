package com.rental.divine_costume.dto.requestdto;

import com.rental.divine_costume.entity.items.StatusEnum;
import lombok.*;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CostumeDto {
    private Long id;
    private Long costumeVariantId;
    private String size;
    private Integer serialNumber;
    private BigDecimal costPrice;
    private BigDecimal rentalPrice;
    private BigDecimal deposit;
    private Integer quantity;
    private StatusEnum status;
    private Boolean isDeleted;
}
