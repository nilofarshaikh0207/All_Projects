package com.rental.divine_costume.dto.responsedto;

import lombok.*;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CostumeInventoryResponseDto {
    private Long id;
    private Long categoryId;
    private Long variantId;
    private String categoryName;
    private String variantDescription;
    private String size;
    private Integer count;
    private String imageUrl;
    private List<String> serialNumbers;
    private String style;
    private String primaryColor;
    private String secondaryColor;
    private String tertiaryColor;
    private java.math.BigDecimal costPrice;
    private java.math.BigDecimal rentalPrice;
    private java.math.BigDecimal deposit;
}
