import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../environments/environment';

// DTOs matching new backend structure
export interface CategoryReportResponseDto {
    categoryId: number;
    categoryName: string;
    shortCode: string;
    totalCount: number;
    activeCount: number;
    inactiveCount: number;
    isActive: boolean;
    isDeleted: boolean;
}

export interface VariantReportResponseDto {
    variantId: number;
    variantDescription: string;
    categoryId: number;
    categoryName: string;
    costumeCount: number;
    noOfPieces: number;
    primaryColor: string;
    secondaryColor: string;
    tertiaryColor: string;
    style: string;
    isActive: boolean;
    isDeleted: boolean;
}

export interface CostumeReportResponseDto {
    costumeId: number;
    variantId: number;
    variantDescription: string;
    categoryId: number;
    categoryName: string;
    size: string;
    serialNumber: number;
    costPrice: number;
    rentalPrice: number;
    deposit: number;
    status: string;
    isDeleted: boolean;
    noOfPieces?: number;
    partNames?: string[];
}

// ==================== Report Summary DTOs ====================

export interface ReportSummaryMetrics {
    totalCostumes: number;
    availableCount: number;
    rentedCount: number;
    availablePercentage: number;
    rentedPercentage: number;
    totalCategories: number;
    totalVariants: number;
    avgCostPrice?: number;
    avgRentalPrice?: number;
    statusDistribution?: { [key: string]: number };
    pieceDistribution?: { [key: number]: number };
    deletedCount?: number;
    activeCount?: number;
}

export interface CategorySummaryDto {
    categoryId: number;
    categoryName: string;
    totalVariants: number;
    totalCostumes: number;
    availableCount: number;
    rentedCount: number;
    utilizationPercentage: number;
}

export interface SizeDistributionDto {
    size: string;
    count: number;
    percentage: number;
}

export interface TopCategoryDto {
    categoryName: string;
    costumeCount: number;
}

export interface VariantSummaryDto {
    variantId: number;
    variantDescription: string;
    categoryName: string;
    totalCostumes: number;
    availableCount: number;
    rentedCount: number;
    utilizationPercentage: number;
}

export interface MessageResponse<T> {
    status: string;
    message: string;
    data: T;
    timestamp: string;
}

export interface PagedResponse<T> {
    content: T[];
    pageNumber: number;
    pageSize: number;
    totalElements: number;
    totalPages: number;
    first: boolean;
    last: boolean;
    empty: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class ReportService {
    private baseUrl = `${environment.apiUrl}/api/reports`;

    constructor(private http: HttpClient) { }

    // ==================== Category Reports ====================

    /**
     * Get all category reports with total count and active/inactive status
     */
    getAllCategoryReports(): Observable<CategoryReportResponseDto[]> {
        return this.http.get<MessageResponse<CategoryReportResponseDto[]>>(`${this.baseUrl}/category`)
            .pipe(map(response => response.data));
    }

    /**
     * Get category report by ID
     */
    getCategoryReportById(categoryId: number): Observable<CategoryReportResponseDto> {
        return this.http.get<MessageResponse<CategoryReportResponseDto>>(`${this.baseUrl}/category/${categoryId}`)
            .pipe(map(response => response.data));
    }

    /**
     * Get category reports filtered by active status
     */
    getCategoryReportsByStatus(isActive?: boolean): Observable<CategoryReportResponseDto[]> {
        let params = new HttpParams();
        if (isActive !== undefined) {
            params = params.set('isActive', isActive.toString());
        }
        return this.http.get<MessageResponse<CategoryReportResponseDto[]>>(`${this.baseUrl}/category/status`, { params })
            .pipe(map(response => response.data));
    }

    // ==================== Variant Reports ====================

    /**
     * Get all variant reports with filters
     */
    getAllVariantReports(
        categoryId?: number,
        isActive?: boolean,
        noOfPieces?: number,
        color?: string,
        style?: string
    ): Observable<VariantReportResponseDto[]> {
        let params = new HttpParams();
        if (categoryId !== undefined) params = params.set('categoryId', categoryId.toString());
        if (isActive !== undefined) params = params.set('isActive', isActive.toString());
        if (noOfPieces !== undefined) params = params.set('noOfPieces', noOfPieces.toString());
        if (color) params = params.set('color', color);
        if (style) params = params.set('style', style);

        return this.http.get<MessageResponse<VariantReportResponseDto[]>>(`${this.baseUrl}/variant`, { params })
            .pipe(map(response => response.data));
    }

    /**
     * Get variant reports by category ID
     */
    getVariantReportsByCategoryId(categoryId: number): Observable<VariantReportResponseDto[]> {
        return this.http.get<MessageResponse<VariantReportResponseDto[]>>(`${this.baseUrl}/variant/category/${categoryId}`)
            .pipe(map(response => response.data));
    }

    /**
     * Get variant reports filtered by active status
     */
    getVariantReportsByStatus(isActive?: boolean): Observable<VariantReportResponseDto[]> {
        let params = new HttpParams();
        if (isActive !== undefined) {
            params = params.set('isActive', isActive.toString());
        }
        return this.http.get<MessageResponse<VariantReportResponseDto[]>>(`${this.baseUrl}/variant/status`, { params })
            .pipe(map(response => response.data));
    }

    /**
     * Get variant reports filtered by number of pieces (parts)
     */
    getVariantReportsByParts(noOfPieces: number): Observable<VariantReportResponseDto[]> {
        return this.http.get<MessageResponse<VariantReportResponseDto[]>>(`${this.baseUrl}/variant/parts?noOfPieces=${noOfPieces}`)
            .pipe(map(response => response.data));
    }

    /**
     * Get variant reports filtered by color
     */
    getVariantReportsByColor(color: string): Observable<VariantReportResponseDto[]> {
        return this.http.get<MessageResponse<VariantReportResponseDto[]>>(`${this.baseUrl}/variant/color?color=${color}`)
            .pipe(map(response => response.data));
    }

    /**
     * Get variant reports filtered by style
     */
    getVariantReportsByStyle(style: string): Observable<VariantReportResponseDto[]> {
        return this.http.get<MessageResponse<VariantReportResponseDto[]>>(`${this.baseUrl}/variant/style?style=${style}`)
            .pipe(map(response => response.data));
    }

    // ==================== Costume Reports ====================

    /**
     * Get all costume reports with filters
     */
    getAllCostumeReports(
        variantId?: number,
        categoryId?: number,
        size?: string,
        status?: string,
        minCostPrice?: number,
        maxCostPrice?: number,
        minRentalPrice?: number,
        maxRentalPrice?: number,
        minDeposit?: number,
        maxDeposit?: number,
        isDeleted?: boolean,
        noOfPieces?: number
    ): Observable<CostumeReportResponseDto[]> {
        let params = new HttpParams();
        if (variantId !== undefined && variantId !== null) params = params.set('variantId', variantId.toString());
        if (categoryId !== undefined && categoryId !== null) params = params.set('categoryId', categoryId.toString());
        if (size) params = params.set('size', size);
        if (status && status !== 'all') params = params.set('status', status);
        if (minCostPrice !== undefined && minCostPrice !== null) params = params.set('minCostPrice', minCostPrice.toString());
        if (maxCostPrice !== undefined && maxCostPrice !== null) params = params.set('maxCostPrice', maxCostPrice.toString());
        if (minRentalPrice !== undefined && minRentalPrice !== null) params = params.set('minRentalPrice', minRentalPrice.toString());
        if (maxRentalPrice !== undefined && maxRentalPrice !== null) params = params.set('maxRentalPrice', maxRentalPrice.toString());
        if (minDeposit !== undefined && minDeposit !== null) params = params.set('minDeposit', minDeposit.toString());
        if (maxDeposit !== undefined && maxDeposit !== null) params = params.set('maxDeposit', maxDeposit.toString());
        if (isDeleted !== undefined && isDeleted !== null) params = params.set('isDeleted', isDeleted.toString());
        if (noOfPieces !== undefined && noOfPieces !== null) params = params.set('noOfPieces', noOfPieces.toString());

        return this.http.get<MessageResponse<CostumeReportResponseDto[]>>(`${this.baseUrl}/costume`, { params })
            .pipe(map(response => response.data));
    }

    /**
     * Get paginated costume reports with filters
     */
    getPaginatedCostumeReports(
        page: number = 0,
        size: number = 10,
        filters: any = {}
    ): Observable<PagedResponse<CostumeReportResponseDto>> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString());

        if (filters.variantId) params = params.set('variantId', filters.variantId.toString());
        if (filters.categoryId) params = params.set('categoryId', filters.categoryId.toString());
        if (filters.size) params = params.set('sizeFilter', filters.size);
        if (filters.status && filters.status !== 'all') params = params.set('status', filters.status);
        if (filters.minCostPrice !== null && filters.minCostPrice !== undefined) params = params.set('minCostPrice', filters.minCostPrice.toString());
        if (filters.maxCostPrice !== null && filters.maxCostPrice !== undefined) params = params.set('maxCostPrice', filters.maxCostPrice.toString());
        if (filters.minRentalPrice !== null && filters.minRentalPrice !== undefined) params = params.set('minRentalPrice', filters.minRentalPrice.toString());
        if (filters.maxRentalPrice !== null && filters.maxRentalPrice !== undefined) params = params.set('maxRentalPrice', filters.maxRentalPrice.toString());
        if (filters.minDeposit !== null && filters.minDeposit !== undefined) params = params.set('minDeposit', filters.minDeposit.toString());
        if (filters.maxDeposit !== null && filters.maxDeposit !== undefined) params = params.set('maxDeposit', filters.maxDeposit.toString());

        if (filters.isDeleted === 'deleted') params = params.set('isDeleted', 'true');
        else if (filters.isDeleted === 'notDeleted') params = params.set('isDeleted', 'false');

        if (filters.noOfPieces !== undefined && filters.noOfPieces !== null) params = params.set('noOfPieces', filters.noOfPieces.toString());
        if (filters.searchTerm) params = params.set('search', filters.searchTerm);

        return this.http.get<MessageResponse<PagedResponse<CostumeReportResponseDto>>>(`${this.baseUrl}/costume/paginated`, { params })
            .pipe(map(response => response.data));
    }

    /**
     * Get costume reports by variant ID
     */
    getCostumeReportsByVariantId(variantId: number): Observable<CostumeReportResponseDto[]> {
        return this.http.get<MessageResponse<CostumeReportResponseDto[]>>(`${this.baseUrl}/costume/variant/${variantId}`)
            .pipe(map(response => response.data));
    }

    /**
     * Get costume reports filtered by size
     */
    getCostumeReportsBySize(size: string): Observable<CostumeReportResponseDto[]> {
        return this.http.get<MessageResponse<CostumeReportResponseDto[]>>(`${this.baseUrl}/costume/size?size=${size}`)
            .pipe(map(response => response.data));
    }

    /**
     * Get costume reports filtered by status
     */
    getCostumeReportsByStatus(status: string): Observable<CostumeReportResponseDto[]> {
        return this.http.get<MessageResponse<CostumeReportResponseDto[]>>(`${this.baseUrl}/costume/status?status=${status}`)
            .pipe(map(response => response.data));
    }

    /**
     * Get costume reports filtered by category ID
     */
    getCostumeReportsByCategory(categoryId: number): Observable<CostumeReportResponseDto[]> {
        return this.http.get<MessageResponse<CostumeReportResponseDto[]>>(`${this.baseUrl}/costume/category/${categoryId}`)
            .pipe(map(response => response.data));
    }

    /**
     * Get costume reports filtered by price range
     */
    getCostumeReportsByPriceRange(minPrice?: number, maxPrice?: number): Observable<CostumeReportResponseDto[]> {
        let params = new HttpParams();
        if (minPrice !== undefined) params = params.set('minPrice', minPrice.toString());
        if (maxPrice !== undefined) params = params.set('maxPrice', maxPrice.toString());

        return this.http.get<MessageResponse<CostumeReportResponseDto[]>>(`${this.baseUrl}/costume/price`, { params })
            .pipe(map(response => response.data));
    }

    /**
     * Get costume reports filtered by deleted status
     */
    getCostumeReportsByDeletedStatus(isDeleted?: boolean): Observable<CostumeReportResponseDto[]> {
        let params = new HttpParams();
        if (isDeleted !== undefined) {
            params = params.set('isDeleted', isDeleted.toString());
        }
        return this.http.get<MessageResponse<CostumeReportResponseDto[]>>(`${this.baseUrl}/costume/deleted`, { params })
            .pipe(map(response => response.data));
    }

    // ==================== Report Summary APIs ====================

    /**
     * Get overall summary metrics (total costumes, availability, etc.)
     */
    getSummaryMetrics(): Observable<ReportSummaryMetrics> {
        return this.http.get<MessageResponse<ReportSummaryMetrics>>(`${this.baseUrl}/summary/metrics`)
            .pipe(map(response => response.data));
    }

    /**
     * Get category-wise summary with utilization
     */
    getCategorySummaries(): Observable<CategorySummaryDto[]> {
        return this.http.get<MessageResponse<CategorySummaryDto[]>>(`${this.baseUrl}/summary/categories`)
            .pipe(map(response => response.data));
    }

    /**
     * Get top N categories by costume count
     */
    getTopCategories(limit: number = 5): Observable<TopCategoryDto[]> {
        return this.http.get<MessageResponse<TopCategoryDto[]>>(`${this.baseUrl}/summary/top-categories?limit=${limit}`)
            .pipe(map(response => response.data));
    }

    /**
     * Get size distribution across all costumes
     */
    getSizeDistribution(): Observable<SizeDistributionDto[]> {
        return this.http.get<MessageResponse<SizeDistributionDto[]>>(`${this.baseUrl}/summary/size-distribution`)
            .pipe(map(response => response.data));
    }

    /**
     * Get variant-wise summary with utilization
     */
    getVariantSummaries(categoryId?: number): Observable<VariantSummaryDto[]> {
        let params = new HttpParams();
        if (categoryId !== undefined) {
            params = params.set('categoryId', categoryId.toString());
        }
        return this.http.get<MessageResponse<VariantSummaryDto[]>>(`${this.baseUrl}/summary/variants`, { params })
            .pipe(map(response => response.data));
    }

    /**
     * Get costume summary by size
     */
    getCostumeSummaryBySize(size: string): Observable<any> {
        return this.http.get<MessageResponse<any>>(`${this.baseUrl}/summary/by-size?size=${size}`)
            .pipe(map(response => response.data));
    }
}
