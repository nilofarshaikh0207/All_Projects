export interface CostumeVariantDto {
    id?: number;
    categoryId: number;
    variantDescription: string;
    style: string;
    primaryColor: string;
    secondaryColor?: string;
    tertiaryColor?: string;
    noOfPieces: number;
    isDeleted?: boolean;
    isActive?: boolean;
}

export interface CostumeVariantImageDto {
    id?: number;
    costumeVariantId?: number;
    image1: string;
    image2?: string;
    image3?: string;
    isDeleted?: boolean;
}

export interface CostumeVariantPartsDto {
    id?: number;
    costumeVariantId?: number;
    partName: string;
    partImage?: string;
}

export interface NewVariantDto {
    costumeVariant: CostumeVariantDto;
    costumeVariantImage: CostumeVariantImageDto;
    costumeVariantPartsList?: CostumeVariantPartsDto[];
    costumeCount?: number;
}
