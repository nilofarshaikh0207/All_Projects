package com.rental.divine_costume.dto.requestdto;

import com.rental.divine_costume.entity.items.CostumeVariant;
import com.rental.divine_costume.entity.items.CostumeVariantImage;
import com.rental.divine_costume.entity.items.CostumeVariantParts;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.util.List;

@Getter
@Setter
@ToString
public class NewVariantDto {

    private CostumeVariantDto costumeVariant;
    private CostumeVariantImageDto costumeVariantImage;
    private List<CostumeVariantPartsDto> costumeVariantPartsList;
    private long costumeCount;
}
