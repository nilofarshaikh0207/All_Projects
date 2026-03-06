package com.rental.divine_costume.dto.requestdto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CostumeVariantImageDto {
    private Long id;
    private Long costumeVariantId;
    private String image1;
    private String image2;
    private String image3;
    private Boolean isDeleted;
}
