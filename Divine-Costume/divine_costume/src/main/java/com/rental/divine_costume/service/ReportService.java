package com.rental.divine_costume.service;

import com.rental.divine_costume.dto.responsedto.CategoryReportResponseDto;
import com.rental.divine_costume.dto.responsedto.CostumeReportResponseDto;
import com.rental.divine_costume.dto.responsedto.VariantReportResponseDto;
import com.rental.divine_costume.entity.items.StatusEnum;

import java.math.BigDecimal;
import java.util.List;

public interface ReportService {
    
    // ==================== Category Reports ====================
    
    /**
     * Get all category reports with total count and active/inactive status
     */
    List<CategoryReportResponseDto> getAllCategoryReports();
    
    /**
     * Get category report by ID
     */
    CategoryReportResponseDto getCategoryReportById(Long categoryId);
    
    /**
     * Get category reports filtered by active status
     */
    List<CategoryReportResponseDto> getCategoryReportsByStatus(Boolean isActive);
    
    // ==================== Variant Reports ====================
    
    /**
     * Get all variant reports with category-wise count
     */
    List<VariantReportResponseDto> getAllVariantReports();
    
    /**
     * Get variant reports by category ID
     */
    List<VariantReportResponseDto> getVariantReportsByCategoryId(Long categoryId);
    
    /**
     * Get variant reports filtered by active status
     */
    List<VariantReportResponseDto> getVariantReportsByStatus(Boolean isActive);
    
    /**
     * Get variant reports filtered by number of pieces (parts)
     */
    List<VariantReportResponseDto> getVariantReportsByParts(Integer noOfPieces);
    
    /**
     * Get variant reports filtered by color (primary, secondary, or tertiary)
     */
    List<VariantReportResponseDto> getVariantReportsByColor(String color);
    
    /**
     * Get variant reports filtered by style
     */
    List<VariantReportResponseDto> getVariantReportsByStyle(String style);
    
    /**
     * Get variant reports with multiple filters
     */
    List<VariantReportResponseDto> getVariantReportsWithFilters(
            Long categoryId,
            Boolean isActive,
            Integer noOfPieces,
            String color,
            String style
    );
    
    // ==================== Costume Reports ====================
    
    /**
     * Get all costume reports
     */
    List<CostumeReportResponseDto> getAllCostumeReports();
    
    /**
     * Get costume reports by variant ID with costume count
     */
    List<CostumeReportResponseDto> getCostumeReportsByVariantId(Long variantId);
    
    /**
     * Get costume reports filtered by size
     */
    List<CostumeReportResponseDto> getCostumeReportsBySize(String size);
    
    /**
     * Get costume reports filtered by status (AVAILABLE, RENTED, etc.)
     */
    List<CostumeReportResponseDto> getCostumeReportsByStatus(StatusEnum status);
    
    /**
     * Get costume reports filtered by category ID
     */
    List<CostumeReportResponseDto> getCostumeReportsByCategory(Long categoryId);
    
    /**
     * Get costume reports filtered by price range
     */
    List<CostumeReportResponseDto> getCostumeReportsByPriceRange(
            BigDecimal minPrice,
            BigDecimal maxPrice
    );
    
    /**
     * Get costume reports filtered by deleted status
     */
    List<CostumeReportResponseDto> getCostumeReportsByDeletedStatus(Boolean isDeleted);
    
    List<CostumeReportResponseDto> getCostumeReportsWithFilters(
            Long variantId,
            Long categoryId,
            String size,
            StatusEnum status,
            BigDecimal minCostPrice,
            BigDecimal maxCostPrice,
            BigDecimal minRentalPrice,
            BigDecimal maxRentalPrice,
            BigDecimal minDeposit,
            BigDecimal maxDeposit,
            Boolean isDeleted,
            Integer noOfPieces
    );

    /**
     * Get paginated costume reports with filters
     */
    com.rental.divine_costume.dto.responsedto.PagedResponse<CostumeReportResponseDto> getPaginatedCostumeReports(
            int page, int size, Long variantId, Long categoryId, String itemSize, StatusEnum status,
            BigDecimal minCostPrice, BigDecimal maxCostPrice,
            BigDecimal minRentalPrice, BigDecimal maxRentalPrice,
            BigDecimal minDeposit, BigDecimal maxDeposit,
            Boolean isDeleted, String search, Integer noOfPieces
    );

    // ==================== Summary Reports ====================
    
    /**
     * Get overall inventory summary metrics
     */
    com.rental.divine_costume.dto.responsedto.ReportSummaryMetrics getSummaryMetrics();
    
    /**
     * Get detailed summaries for all categories
     */
    List<com.rental.divine_costume.dto.responsedto.CategorySummaryDto> getCategorySummaries();
    
    /**
     * Get top categories by costume count
     */
    List<com.rental.divine_costume.dto.responsedto.TopCategoryDto> getTopCategories(Integer limit);
    
    /**
     * Get distribution of costumes across sizes
     */
    List<com.rental.divine_costume.dto.responsedto.SizeDistributionDto> getSizeDistribution();
    
    /**
     * Get detailed summaries for all variants
     */
    List<com.rental.divine_costume.dto.responsedto.VariantSummaryDto> getVariantSummaries(Long categoryId);
}
