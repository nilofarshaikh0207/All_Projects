package com.rental.divine_costume.dto.requestdto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CostumeVariantPartsDto {
    private Long id;
    private Long costumeVariantId;
    private String partName;
    private String partImage;
    private Boolean isDeleted;
}
