package com.rental.divine_costume.dto.responsedto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VariantImageResponseDto {
    private Long id;
    private Long costumeVariantId;
    private String image1;
    private String image2;
    private String image3;
    private Boolean isDeleted;
}
