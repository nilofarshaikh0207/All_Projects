package com.rental.divine_costume.dto.requestdto;

import lombok.*;

import java.util.List;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@ToString
public class CompleteCostumeDto {

    private CostumeDto costumeDto;
    private List<CostumePartsDto> costumePartsDto;
    private NewVariantDto newVariantDto;
}
