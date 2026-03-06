export interface CategoryDto {
    id?: number;
    categoryName: string;
    shortCode: string;
    isDeleted?: boolean;
    isActive?: boolean;
}

export interface CategoryResponseDto {
    id: number;
    categoryName: string;
    shortCode: string;
    isDeleted: boolean;
    isActive: boolean;
}
