package com.rental.divine_costume.dto.requestdto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CostumeVariantDto {
    private Long id;
    private Long categoryId;
    private String variantDescription;
    private String style;
    private String primaryColor;
    private String secondaryColor;
    private String tertiaryColor;
    private Integer noOfPieces;
    private Boolean isDeleted;
    private Boolean isActive;
}
