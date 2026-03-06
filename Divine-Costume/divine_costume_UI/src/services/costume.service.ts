import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, forkJoin, of } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { environment } from '../environments/environment';
import { NewVariantDto, CostumeVariantImageDto } from '../models/variant.model';
import { CategoryResponseDto } from '../models/category.model';

// --- Frontend Models (UI Consumption) ---

export interface CostumeProduct {
    id: number;
    name: string;
    description: string;
    pricePerDay: number;
    images: string[];
    category: string;
    size: string;
    color: string;
    fabric: string;
    gender: 'men' | 'women' | 'unisex';
    rentedCount: number;
    createdAt: string;
    available?: boolean;
    deposit?: number;
    variantId?: number;
    costumeCount?: number;
}

export interface CostumeVariantDetail {
    colorKey: string;
    displayName: string;
    thumbnail: string;
    images: string[];
    rentPerDay: number;
    deposit: number;
    sizes: { size: string; stock: number }[];
    secondaryColor?: string;
    tertiaryColor?: string;
}

export interface CostumeDetailModel {
    id: number;
    name: string;
    shortDescription: string;
    variants: CostumeVariantDetail[];
    parts?: { partName: string; partImage?: string }[];
    noOfPieces?: number;
    style?: string;
}

// --- Backend DTO Models (API Alignment) ---

export enum StatusEnum {
    AVAILABLE = 'AVAILABLE',
    RENTED = 'RENTED',
    MAINTENANCE = 'MAINTENANCE',
    LOST = 'LOST',
    DAMAGED = 'DAMAGED',
    DISCARDED = 'DISCARDED'
}

export interface CostumeDto {
    id: number;
    costumeVariantId: number;
    size: string;
    serialNumber: number;
    costPrice: number;
    rentalPrice: number;
    deposit: number;
    quantity: number;
    status: StatusEnum;
    isDeleted: boolean;
}

export interface CostumePartsDto {
    id: number;
    costumeId: number;
    costumeVariantPartsId: number;
    costPrice: number;
    rentalPrice: number;
    deposit: number;
    status: StatusEnum;
    isDeleted: boolean;
}

export interface CostumeVariantDto {
    id: number;
    categoryId: number;
    variantDescription: string;
    style: string;
    primaryColor: string;
    secondaryColor: string;
    tertiaryColor: string;
    noOfPieces: number;
    isDeleted: boolean;
    isActive: boolean;
}

export interface CostumeVariantImageDtoLegacy {
    id: number;
    costumeVariantId: number;
    image1: string;
    image2: string;
    image3: string;
    isDeleted: boolean;
}

export interface CostumeVariantPartsDto {
    id: number;
    costumeVariantId: number;
    partName: string;
    description: string;
    isDeleted: boolean;
}

export interface CompleteCostumeDto {
    costumeDto: CostumeDto;
    costumePartsDto: CostumePartsDto[];
    newVariantDto: {
        costumeVariant: CostumeVariantDto;
        costumeVariantImage: CostumeVariantImageDtoLegacy;
        costumeVariantPartsList: CostumeVariantPartsDto[];
    };
}

export interface MessageResponse<T> {
    status: string; // e.g., "OK", "NOT_FOUND"
    message: string;
    data: T;
}

@Injectable({
    providedIn: 'root'
})
export class CostumeService {
    private apiUrl = `${environment.apiUrl}/api/costume`;
    private variantApiUrl = `${environment.apiUrl}/api/variant`;
    private categoryApiUrl = `${environment.apiUrl}/api/category`;

    constructor(private http: HttpClient) { }

    /**
     * Fetch all variants from backend and transform to CostumeProduct format.
     * Also fetches categories to resolve category names from IDs.
     */
    getAllCostumes(): Observable<CostumeProduct[]> {
        const variants$ = this.http.get<MessageResponse<NewVariantDto[]>>(this.variantApiUrl);
        const categories$ = this.http.get<MessageResponse<CategoryResponseDto[]>>(this.categoryApiUrl).pipe(
            catchError(() => of({ status: 'OK', message: '', data: [] as CategoryResponseDto[] }))
        );

        return forkJoin([variants$, categories$]).pipe(
            map(([variantsRes, categoriesRes]) => {
                const categoryMap = new Map<number, string>();
                if (categoriesRes.data) {
                    categoriesRes.data.forEach(cat => categoryMap.set(cat.id, cat.categoryName));
                }
                return this.transformVariantsToCostumeProducts(variantsRes.data || [], categoryMap);
            })
        );
    }

    /**
     * Get costume detail by variant ID.
     * Fetches variant info (images, colors, parts) AND physical costumes (prices, sizes, stock)
     */
    getCostumeDetail(id: number): Observable<CostumeDetailModel | null> {
        // Step 1: Fetch variant info
        return this.http.get<MessageResponse<NewVariantDto>>(`${this.variantApiUrl}/${id}`).pipe(
            switchMap(variantRes => {
                if (!variantRes.data) return of(null);
                const variantDesc = variantRes.data.costumeVariant.variantDescription;

                // Step 2: Fetch all physical costumes for this variant (for prices, sizes, stock)
                const costumes$ = this.http.get<MessageResponse<CompleteCostumeDto[]>>(
                    `${this.apiUrl}/variant`,
                    { params: { variantDesc } }
                ).pipe(
                    catchError(() => of({ status: 'OK', message: '', data: [] as CompleteCostumeDto[] }))
                );

                return costumes$.pipe(
                    map(costumesRes => this.transformVariantToDetail(variantRes.data, costumesRes.data || []))
                );
            }),
            catchError(() => of(null))
        );
    }

    /**
     * Get unique filter options from all variants
     */
    getFilterOptions(): Observable<{
        categories: string[];
        sizes: string[];
        colors: string[];
    }> {
        const variants$ = this.http.get<MessageResponse<NewVariantDto[]>>(this.variantApiUrl);
        const categories$ = this.http.get<MessageResponse<CategoryResponseDto[]>>(this.categoryApiUrl).pipe(
            catchError(() => of({ status: 'OK', message: '', data: [] as CategoryResponseDto[] }))
        );

        return forkJoin([variants$, categories$]).pipe(
            map(([variantsRes, categoriesRes]) => {
                const categoryMap = new Map<number, string>();
                if (categoriesRes.data) {
                    categoriesRes.data.forEach(cat => categoryMap.set(cat.id, cat.categoryName));
                }

                const categoriesSet = new Set<string>();
                const colors = new Set<string>();

                if (variantsRes.data) {
                    variantsRes.data.forEach(v => {
                        const catName = categoryMap.get(v.costumeVariant.categoryId);
                        if (catName) categoriesSet.add(catName);
                        if (v.costumeVariant.primaryColor) colors.add(v.costumeVariant.primaryColor);
                    });
                }

                return {
                    categories: Array.from(categoriesSet).sort(),
                    sizes: [], // Sizes come from individual costumes, not variants
                    colors: Array.from(colors).sort()
                };
            })
        );
    }

    /**
     * Transform NewVariantDto[] to CostumeProduct[] for the list view
     */
    private transformVariantsToCostumeProducts(
        variants: NewVariantDto[],
        categoryMap: Map<number, string>
    ): CostumeProduct[] {
        if (!variants) return [];

        return variants
            .filter(v => !v.costumeVariant.isDeleted && v.costumeVariant.isActive !== false)
            .map(v => {
                const variant = v.costumeVariant;
                const images = v.costumeVariantImage;
                const categoryName = categoryMap.get(variant.categoryId) || 'Costume';

                return {
                    id: variant.id!,
                    variantId: variant.id,
                    name: variant.variantDescription || variant.style || 'Costume',
                    description: this.buildDescription(variant, v.costumeVariantPartsList),
                    pricePerDay: 0, // Price is on individual costumes, not variants
                    images: this.extractVariantImages(images),
                    category: categoryName,
                    size: '',
                    color: variant.primaryColor || '',
                    fabric: variant.style || '',
                    gender: 'unisex' as const,
                    rentedCount: 0,
                    createdAt: new Date().toISOString().split('T')[0],
                    available: true,
                    deposit: 0,
                    costumeCount: v.costumeCount || 0
                };
            });
    }

    /**
     * Build a user-friendly description from variant data
     */
    private buildDescription(variant: any, parts?: any[]): string {
        const pieces: string[] = [];
        if (variant.style) pieces.push(`Style: ${variant.style}`);
        if (variant.primaryColor) {
            let colorStr = variant.primaryColor;
            if (variant.secondaryColor) colorStr += `, ${variant.secondaryColor}`;
            if (variant.tertiaryColor) colorStr += `, ${variant.tertiaryColor}`;
            pieces.push(`Colors: ${colorStr}`);
        }
        if (variant.noOfPieces) pieces.push(`${variant.noOfPieces} pieces`);
        if (parts && parts.length > 0) {
            const partNames = parts.map((p: any) => p.partName).filter(Boolean);
            if (partNames.length > 0) pieces.push(`Includes: ${partNames.join(', ')}`);
        }
        return pieces.join(' • ') || variant.variantDescription || '';
    }

    /**
     * Transform a single NewVariantDto + physical costumes to CostumeDetailModel for detail view.
     * The costumes provide rental price, deposit, sizes, and availability.
     */
    private transformVariantToDetail(v: NewVariantDto, costumes: CompleteCostumeDto[]): CostumeDetailModel {
        const variant = v.costumeVariant;
        const images = v.costumeVariantImage;
        const extractedImages = this.extractVariantImages(images);

        // Group costumes by size to calculate stock
        const sizeMap = new Map<string, { stock: number; rental: number; deposit: number }>();

        // Only consider non-deleted costumes
        const activeCostumes = costumes.filter(c => !c.costumeDto.isDeleted);

        activeCostumes.forEach(c => {
            const size = c.costumeDto.size || 'Free Size';
            const existing = sizeMap.get(size);
            const isAvailable = c.costumeDto.status === 'AVAILABLE';

            if (!existing) {
                sizeMap.set(size, {
                    stock: isAvailable ? 1 : 0,
                    rental: Number(c.costumeDto.rentalPrice) || 0,
                    deposit: Number(c.costumeDto.deposit) || 0
                });
            } else {
                if (isAvailable) existing.stock++;
                // Use the max rental/deposit if different sizes have different prices
                if (Number(c.costumeDto.rentalPrice) > existing.rental) {
                    existing.rental = Number(c.costumeDto.rentalPrice);
                }
                if (Number(c.costumeDto.deposit) > existing.deposit) {
                    existing.deposit = Number(c.costumeDto.deposit);
                }
            }
        });

        const sizes = Array.from(sizeMap.entries()).map(([size, data]) => ({
            size,
            stock: data.stock
        }));

        // Get the representative rental price and deposit (first available costume or first costume)
        const firstAvailable = activeCostumes.find(c => c.costumeDto.status === 'AVAILABLE') || activeCostumes[0];
        const rentPerDay = firstAvailable ? Number(firstAvailable.costumeDto.rentalPrice) || 0 : 0;
        const deposit = firstAvailable ? Number(firstAvailable.costumeDto.deposit) || 0 : 0;

        const detail: CostumeVariantDetail = {
            colorKey: (variant.primaryColor || '').toLowerCase(),
            displayName: variant.primaryColor || 'Default',
            thumbnail: extractedImages[0] || '',
            images: extractedImages,
            rentPerDay,
            deposit,
            sizes,
            secondaryColor: variant.secondaryColor || undefined,
            tertiaryColor: variant.tertiaryColor || undefined
        };

        // Extract parts info
        const parts = (v.costumeVariantPartsList || []).map((p: any) => ({
            partName: p.partName || '',
            partImage: p.partImage || undefined
        })).filter((p: any) => p.partName);

        return {
            id: variant.id!,
            name: variant.variantDescription || variant.style || 'Costume',
            shortDescription: this.buildDescription(variant, v.costumeVariantPartsList),
            variants: [detail],
            parts: parts.length > 0 ? parts : undefined,
            noOfPieces: variant.noOfPieces || undefined,
            style: variant.style || undefined
        };
    }

    /**
     * Extract image URLs from variant image DTO.
     * Converts filenames to full API URLs using /api/variant/image?name=<filename>
     */
    private extractVariantImages(images: CostumeVariantImageDto | undefined): string[] {
        if (!images) return [];
        const result: string[] = [];
        if (images.image1) result.push(this.getVariantImageUrl(images.image1));
        if (images.image2) result.push(this.getVariantImageUrl(images.image2));
        if (images.image3) result.push(this.getVariantImageUrl(images.image3));
        return result;
    }

    /**
     * Convert image name/path to full variant image URL
     */
    private getVariantImageUrl(imageNameOrUrl: string): string {
        if (!imageNameOrUrl) return '';
        // If it's already a full URL, return as-is
        if (imageNameOrUrl.startsWith('http://') || imageNameOrUrl.startsWith('https://')) {
            return imageNameOrUrl;
        }
        // If it already contains the image endpoint pattern, prepend base URL
        if (imageNameOrUrl.includes('/api/variant/image')) {
            return `${environment.apiUrl}${imageNameOrUrl.startsWith('/') ? '' : '/'}${imageNameOrUrl}`;
        }
        // Otherwise, build the image URL from the filename
        const fileName = imageNameOrUrl.startsWith('/') ? imageNameOrUrl.substring(1) : imageNameOrUrl;
        return `${environment.apiUrl}/api/variant/image?name=${encodeURIComponent(fileName)}`;
    }

    // --- Bin Operations ---

    getAllDeletedCostumes(): Observable<MessageResponse<CompleteCostumeDto[]>> {
        return this.http.get<MessageResponse<CompleteCostumeDto[]>>(`${this.apiUrl}/delete`);
    }

    undeleteCostume(id: number): Observable<MessageResponse<CostumeDto>> {
        return this.http.put<MessageResponse<CostumeDto>>(`${this.apiUrl}/undelete/${id}`, {});
    }

    permanentlyDeleteCostume(id: number): Observable<MessageResponse<any>> {
        return this.http.delete<MessageResponse<any>>(`${this.apiUrl}/permanent/${id}`);
    }

    deleteCostume(id: number): Observable<MessageResponse<CostumeDto>> {
        return this.http.delete<MessageResponse<CostumeDto>>(`${this.apiUrl}/${id}`);
    }
}

