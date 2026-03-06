package com.rental.divine_costume.dto.responsedto;

import com.rental.divine_costume.entity.items.StatusEnum;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class CostumeResponseDto {
    private Long id;
    private Long costumeVariantId;
    private String size;
    private Integer serialNumber;
    private BigDecimal costPrice;
    private BigDecimal rentalPrice;
    private BigDecimal deposit;
    private StatusEnum status;
    private Boolean isDeleted;
}
