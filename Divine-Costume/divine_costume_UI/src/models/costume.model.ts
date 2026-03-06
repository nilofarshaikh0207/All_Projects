export enum StatusEnum {
    AVAILABLE = 'AVAILABLE',
    RENTED = 'RENTED',
    DAMAGED = 'DAMAGED',
    UNDER_REPAIR = 'UNDER_REPAIR',
    LOST = 'LOST',
    SOLD = 'SOLD',
    RETIRED = 'RETIRED'
}

export interface CostumeDto {
    id?: number;
    costumeVariantId: number;
    size: string;
    serialNumber?: number;
    costPrice: number;
    rentalPrice: number;
    deposit: number;
    quantity?: number;
    status: StatusEnum;
    isDeleted?: boolean;
}

export interface CostumeVariantDto {
    id?: number;
    categoryId: number;
    variantDescription: string;
    noOfPieces: number;
    style: string;
    primaryColor: string;
    secondaryColor?: string;
    tertiaryColor?: string;
    isActive?: boolean;
    isDeleted?: boolean;
}

export interface CostumeVariantImageDto {
    id?: number;
    costumeVariantId?: number;
    image1: string;
    image2?: string;
    image3?: string;
    isDeleted?: boolean;
    [key: string]: any;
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
}

export interface CompleteCostumeDto {
    costumeDto: CostumeDto;
    newVariantDto: NewVariantDto;
    costumePartsDto?: CostumePartsDto[];
}

export interface CostumePartsDto {
    id?: number;
    costumeId?: number;
    costumeVariantPartsId: number;
    costPrice: number;
    rentalPrice: number;
    deposit: number;
    status: StatusEnum;
    isDeleted?: boolean;
}

export interface CostumePartsJoinDto {
    costumeDto: CostumeDto;
    costumePartsDto: CostumePartsDto[];
}
