package com.rental.divine_costume.controller;

import com.rental.divine_costume.dto.responsedto.*;
import com.rental.divine_costume.entity.items.StatusEnum;
import com.rental.divine_costume.messageResponse.MessageResponse;
import com.rental.divine_costume.service.ReportService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "http://localhost:4200")
public class ReportController {

    private final ReportService reportService;

    // ==================== Category Reports ====================

    /**
     * Get all category reports with total count and active/inactive status
     * GET /api/reports/category
     */
    @GetMapping("/category")
    public ResponseEntity<MessageResponse<List<CategoryReportResponseDto>>> getAllCategoryReports() {
        try {
            List<CategoryReportResponseDto> reports = reportService.getAllCategoryReports();
            return ResponseEntity.ok(MessageResponse.success(reports, "Category reports retrieved successfully."));
        } catch (Exception e) {
            log.error("Error fetching category reports", e);
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(MessageResponse.error(HttpStatus.INTERNAL_SERVER_ERROR, 
                            "Error fetching category reports: " + e.getMessage()));
        }
    }

    /**
     * Get category report by ID
     * GET /api/reports/category/{categoryId}
     */
    @GetMapping("/category/{categoryId}")
    public ResponseEntity<MessageResponse<CategoryReportResponseDto>> getCategoryReportById(
            @PathVariable Long categoryId) {
        try {
            CategoryReportResponseDto report = reportService.getCategoryReportById(categoryId);
            return ResponseEntity.ok(MessageResponse.success(report, "Category report retrieved successfully."));
        } catch (RuntimeException e) {
            log.error("Error fetching category report for ID: {}", categoryId, e);
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(MessageResponse.error(HttpStatus.NOT_FOUND, e.getMessage()));
        } catch (Exception e) {
            log.error("Error fetching category report", e);
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(MessageResponse.error(HttpStatus.INTERNAL_SERVER_ERROR, 
                            "Error fetching category report: " + e.getMessage()));
        }
    }

    /**
     * Get category reports filtered by active status
     * GET /api/reports/category/status?isActive=true
     */
    @GetMapping("/category/status")
    public ResponseEntity<MessageResponse<List<CategoryReportResponseDto>>> getCategoryReportsByStatus(
            @RequestParam(required = false) Boolean isActive) {
        try {
            List<CategoryReportResponseDto> reports = reportService.getCategoryReportsByStatus(isActive);
            return ResponseEntity.ok(MessageResponse.success(reports, "Category reports retrieved successfully."));
        } catch (Exception e) {
            log.error("Error fetching category reports by status", e);
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(MessageResponse.error(HttpStatus.INTERNAL_SERVER_ERROR, 
                            "Error fetching category reports: " + e.getMessage()));
        }
    }

    // ==================== Variant Reports ====================

    /**
     * Get all variant reports with category-wise count
     * GET /api/reports/variant
     */
    @GetMapping("/variant")
    public ResponseEntity<MessageResponse<List<VariantReportResponseDto>>> getAllVariantReports(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Boolean isActive,
            @RequestParam(required = false) Integer noOfPieces,
            @RequestParam(required = false) String color,
            @RequestParam(required = false) String style) {
        try {
            List<VariantReportResponseDto> reports;
            
            // If any filter is provided, use the filtered method
            if (categoryId != null || isActive != null || noOfPieces != null || 
                color != null || style != null) {
                reports = reportService.getVariantReportsWithFilters(
                        categoryId, isActive, noOfPieces, color, style);
            } else {
                reports = reportService.getAllVariantReports();
            }
            
            return ResponseEntity.ok(MessageResponse.success(reports, "Variant reports retrieved successfully."));
        } catch (Exception e) {
            log.error("Error fetching variant reports", e);
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(MessageResponse.error(HttpStatus.INTERNAL_SERVER_ERROR, 
                            "Error fetching variant reports: " + e.getMessage()));
        }
    }

    /**
     * Get variant reports by category ID
     * GET /api/reports/variant/category/{categoryId}
     */
    @GetMapping("/variant/category/{categoryId}")
    public ResponseEntity<MessageResponse<List<VariantReportResponseDto>>> getVariantReportsByCategoryId(
            @PathVariable Long categoryId) {
        try {
            List<VariantReportResponseDto> reports = reportService.getVariantReportsByCategoryId(categoryId);
            return ResponseEntity.ok(MessageResponse.success(reports, "Variant reports retrieved successfully."));
        } catch (Exception e) {
            log.error("Error fetching variant reports for category ID: {}", categoryId, e);
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(MessageResponse.error(HttpStatus.INTERNAL_SERVER_ERROR, 
                            "Error fetching variant reports: " + e.getMessage()));
        }
    }

    /**
     * Get variant reports filtered by active status
     * GET /api/reports/variant/status?isActive=true
     */
    @GetMapping("/variant/status")
    public ResponseEntity<MessageResponse<List<VariantReportResponseDto>>> getVariantReportsByStatus(
            @RequestParam(required = false) Boolean isActive) {
        try {
            List<VariantReportResponseDto> reports = reportService.getVariantReportsByStatus(isActive);
            return ResponseEntity.ok(MessageResponse.success(reports, "Variant reports retrieved successfully."));
        } catch (Exception e) {
            log.error("Error fetching variant reports by status", e);
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(MessageResponse.error(HttpStatus.INTERNAL_SERVER_ERROR, 
                            "Error fetching variant reports: " + e.getMessage()));
        }
    }

    /**
     * Get variant reports filtered by number of pieces (parts)
     * GET /api/reports/variant/parts?noOfPieces=3
     */
    @GetMapping("/variant/parts")
    public ResponseEntity<MessageResponse<List<VariantReportResponseDto>>> getVariantReportsByParts(
            @RequestParam Integer noOfPieces) {
        try {
            List<VariantReportResponseDto> reports = reportService.getVariantReportsByParts(noOfPieces);
            return ResponseEntity.ok(MessageResponse.success(reports, "Variant reports retrieved successfully."));
        } catch (Exception e) {
            log.error("Error fetching variant reports by parts", e);
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(MessageResponse.error(HttpStatus.INTERNAL_SERVER_ERROR, 
                            "Error fetching variant reports: " + e.getMessage()));
        }
    }

    /**
     * Get variant reports filtered by color
     * GET /api/reports/variant/color?color=Red
     */
    @GetMapping("/variant/color")
    public ResponseEntity<MessageResponse<List<VariantReportResponseDto>>> getVariantReportsByColor(
            @RequestParam String color) {
        try {
            List<VariantReportResponseDto> reports = reportService.getVariantReportsByColor(color);
            return ResponseEntity.ok(MessageResponse.success(reports, "Variant reports retrieved successfully."));
        } catch (Exception e) {
            log.error("Error fetching variant reports by color", e);
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(MessageResponse.error(HttpStatus.INTERNAL_SERVER_ERROR, 
                            "Error fetching variant reports: " + e.getMessage()));
        }
    }

    /**
     * Get variant reports filtered by style
     * GET /api/reports/variant/style?style=Traditional
     */
    @GetMapping("/variant/style")
    public ResponseEntity<MessageResponse<List<VariantReportResponseDto>>> getVariantReportsByStyle(
            @RequestParam String style) {
        try {
            List<VariantReportResponseDto> reports = reportService.getVariantReportsByStyle(style);
            return ResponseEntity.ok(MessageResponse.success(reports, "Variant reports retrieved successfully."));
        } catch (Exception e) {
            log.error("Error fetching variant reports by style", e);
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(MessageResponse.error(HttpStatus.INTERNAL_SERVER_ERROR, 
                            "Error fetching variant reports: " + e.getMessage()));
        }
    }

    // ==================== Costume Reports ====================

    /**
     * Get all costume reports with multiple filters
     * GET /api/reports/costume?variantId=1&categoryId=1&size=M&status=AVAILABLE&minPrice=100&maxPrice=500&isDeleted=false
     */
    @GetMapping("/costume")
    public ResponseEntity<MessageResponse<List<CostumeReportResponseDto>>> getAllCostumeReports(
            @RequestParam(required = false) Long variantId,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String size,
            @RequestParam(required = false) StatusEnum status,
            @RequestParam(required = false) BigDecimal minCostPrice,
            @RequestParam(required = false) BigDecimal maxCostPrice,
            @RequestParam(required = false) BigDecimal minRentalPrice,
            @RequestParam(required = false) BigDecimal maxRentalPrice,
            @RequestParam(required = false) BigDecimal minDeposit,
            @RequestParam(required = false) BigDecimal maxDeposit,
            @RequestParam(required = false) Boolean isDeleted,
            @RequestParam(required = false) Integer noOfPieces) {
        try {
            List<CostumeReportResponseDto> reports;
            
            // If any filter is provided, use the filtered method
            if (variantId != null || categoryId != null || size != null || status != null || 
                minCostPrice != null || maxCostPrice != null || 
                minRentalPrice != null || maxRentalPrice != null ||
                minDeposit != null || maxDeposit != null || isDeleted != null || noOfPieces != null) {
                reports = reportService.getCostumeReportsWithFilters(
                        variantId, categoryId, size, status, 
                        minCostPrice, maxCostPrice, 
                        minRentalPrice, maxRentalPrice,
                        minDeposit, maxDeposit, isDeleted, noOfPieces);
            } else {
                reports = reportService.getAllCostumeReports();
            }

            // Apply noOfPieces filter to all reports if provided
            if (noOfPieces != null) {
                reports = reports.stream()
                        .filter(r -> r.getNoOfPieces() != null && r.getNoOfPieces().equals(noOfPieces))
                        .collect(Collectors.toList());
            }
            
            return ResponseEntity.ok(MessageResponse.success(reports, "Costume reports retrieved successfully."));
        } catch (Exception e) {
            log.error("Error fetching costume reports", e);
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(MessageResponse.error(HttpStatus.INTERNAL_SERVER_ERROR, 
                            "Error fetching costume reports: " + e.getMessage()));
        }
    }

    /**
     * Get paginated costume reports with multiple filters
     * GET /api/reports/costume/paginated?page=0&size=10&...
     */
    @GetMapping("/costume/paginated")
    public ResponseEntity<MessageResponse<PagedResponse<CostumeReportResponseDto>>> getPaginatedCostumeReports(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) Long variantId,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String sizeFilter,
            @RequestParam(required = false) StatusEnum status,
            @RequestParam(required = false) BigDecimal minCostPrice,
            @RequestParam(required = false) BigDecimal maxCostPrice,
            @RequestParam(required = false) BigDecimal minRentalPrice,
            @RequestParam(required = false) BigDecimal maxRentalPrice,
            @RequestParam(required = false) BigDecimal minDeposit,
            @RequestParam(required = false) BigDecimal maxDeposit,
            @RequestParam(required = false) Boolean isDeleted,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Integer noOfPieces) {
        try {
            PagedResponse<CostumeReportResponseDto> response = reportService.getPaginatedCostumeReports(
                    page, size, variantId, categoryId, sizeFilter, status,
                    minCostPrice, maxCostPrice,
                    minRentalPrice, maxRentalPrice,
                    minDeposit, maxDeposit, isDeleted, search, noOfPieces);
            
            return ResponseEntity.ok(MessageResponse.success(response, "Paginated costume reports retrieved successfully."));
        } catch (Exception e) {
            log.error("Error fetching paginated costume reports", e);
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(MessageResponse.error(HttpStatus.INTERNAL_SERVER_ERROR, 
                            "Error fetching paginated costume reports: " + e.getMessage()));
        }
    }


    /**
     * Get costume reports by variant ID
     * GET /api/reports/costume/variant/{variantId}
     */
    @GetMapping("/costume/variant/{variantId}")
    public ResponseEntity<MessageResponse<List<CostumeReportResponseDto>>> getCostumeReportsByVariantId(
            @PathVariable Long variantId) {
        try {
            List<CostumeReportResponseDto> reports = reportService.getCostumeReportsByVariantId(variantId);
            return ResponseEntity.ok(MessageResponse.success(reports, "Costume reports retrieved successfully."));
        } catch (Exception e) {
            log.error("Error fetching costume reports for variant ID: {}", variantId, e);
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(MessageResponse.error(HttpStatus.INTERNAL_SERVER_ERROR, 
                            "Error fetching costume reports: " + e.getMessage()));
        }
    }

    /**
     * Get costume reports filtered by size
     * GET /api/reports/costume/size?size=M
     */
    @GetMapping("/costume/size")
    public ResponseEntity<MessageResponse<List<CostumeReportResponseDto>>> getCostumeReportsBySize(
            @RequestParam String size) {
        try {
            List<CostumeReportResponseDto> reports = reportService.getCostumeReportsBySize(size);
            return ResponseEntity.ok(MessageResponse.success(reports, "Costume reports retrieved successfully."));
        } catch (Exception e) {
            log.error("Error fetching costume reports by size", e);
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(MessageResponse.error(HttpStatus.INTERNAL_SERVER_ERROR, 
                            "Error fetching costume reports: " + e.getMessage()));
        }
    }

    /**
     * Get costume reports filtered by status
     * GET /api/reports/costume/status?status=AVAILABLE
     */
    @GetMapping("/costume/status")
    public ResponseEntity<MessageResponse<List<CostumeReportResponseDto>>> getCostumeReportsByStatus(
            @RequestParam StatusEnum status) {
        try {
            List<CostumeReportResponseDto> reports = reportService.getCostumeReportsByStatus(status);
            return ResponseEntity.ok(MessageResponse.success(reports, "Costume reports retrieved successfully."));
        } catch (Exception e) {
            log.error("Error fetching costume reports by status", e);
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(MessageResponse.error(HttpStatus.INTERNAL_SERVER_ERROR, 
                            "Error fetching costume reports: " + e.getMessage()));
        }
    }

    /**
     * Get costume reports filtered by category ID
     * GET /api/reports/costume/category/{categoryId}
     */
    @GetMapping("/costume/category/{categoryId}")
    public ResponseEntity<MessageResponse<List<CostumeReportResponseDto>>> getCostumeReportsByCategory(
            @PathVariable Long categoryId) {
        try {
            List<CostumeReportResponseDto> reports = reportService.getCostumeReportsByCategory(categoryId);
            return ResponseEntity.ok(MessageResponse.success(reports, "Costume reports retrieved successfully."));
        } catch (Exception e) {
            log.error("Error fetching costume reports for category ID: {}", categoryId, e);
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(MessageResponse.error(HttpStatus.INTERNAL_SERVER_ERROR, 
                            "Error fetching costume reports: " + e.getMessage()));
        }
    }

    /**
     * Get costume reports filtered by price range
     * GET /api/reports/costume/price?minPrice=100&maxPrice=500
     */
    @GetMapping("/costume/price")
    public ResponseEntity<MessageResponse<List<CostumeReportResponseDto>>> getCostumeReportsByPriceRange(
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice) {
        try {
            List<CostumeReportResponseDto> reports = reportService.getCostumeReportsByPriceRange(minPrice, maxPrice);
            return ResponseEntity.ok(MessageResponse.success(reports, "Costume reports retrieved successfully."));
        } catch (Exception e) {
            log.error("Error fetching costume reports by price range", e);
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(MessageResponse.error(HttpStatus.INTERNAL_SERVER_ERROR, 
                            "Error fetching costume reports: " + e.getMessage()));
        }
    }

    /**
     * Get costume reports filtered by deleted status
     * GET /api/reports/costume/deleted?isDeleted=false
     */
    @GetMapping("/costume/deleted")
    public ResponseEntity<MessageResponse<List<CostumeReportResponseDto>>> getCostumeReportsByDeletedStatus(
            @RequestParam(required = false) Boolean isDeleted) {
        try {
            List<CostumeReportResponseDto> reports = reportService.getCostumeReportsByDeletedStatus(isDeleted);
            return ResponseEntity.ok(MessageResponse.success(reports, "Costume reports retrieved successfully."));
        } catch (Exception e) {
            log.error("Error fetching costume reports by deleted status", e);
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(MessageResponse.error(HttpStatus.INTERNAL_SERVER_ERROR, 
                            "Error fetching costume reports: " + e.getMessage()));
        }
    }

    // ==================== Summary Reports ====================

    @GetMapping("/summary/metrics")
    public ResponseEntity<MessageResponse<ReportSummaryMetrics>> getSummaryMetrics() {
        try {
            ReportSummaryMetrics metrics = reportService.getSummaryMetrics();
            return ResponseEntity.ok(MessageResponse.success(metrics, "Summary metrics retrieved successfully."));
        } catch (Exception e) {
            log.error("Error fetching summary metrics", e);
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(MessageResponse.error(HttpStatus.INTERNAL_SERVER_ERROR, "Error fetching summary metrics: " + e.getMessage()));
        }
    }

    @GetMapping("/summary/categories")
    public ResponseEntity<MessageResponse<List<CategorySummaryDto>>> getCategorySummaries() {
        try {
            List<CategorySummaryDto> summaries = reportService.getCategorySummaries();
            return ResponseEntity.ok(MessageResponse.success(summaries, "Category summaries retrieved successfully."));
        } catch (Exception e) {
            log.error("Error fetching category summaries", e);
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(MessageResponse.error(HttpStatus.INTERNAL_SERVER_ERROR, "Error fetching category summaries: " + e.getMessage()));
        }
    }

    @GetMapping("/summary/top-categories")
    public ResponseEntity<MessageResponse<List<TopCategoryDto>>> getTopCategories(
            @RequestParam(defaultValue = "5") Integer limit) {
        try {
            List<TopCategoryDto> topCategories = reportService.getTopCategories(limit);
            return ResponseEntity.ok(MessageResponse.success(topCategories, "Top categories retrieved successfully."));
        } catch (Exception e) {
            log.error("Error fetching top categories", e);
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(MessageResponse.error(HttpStatus.INTERNAL_SERVER_ERROR, "Error fetching top categories: " + e.getMessage()));
        }
    }

    @GetMapping("/summary/size-distribution")
    public ResponseEntity<MessageResponse<List<SizeDistributionDto>>> getSizeDistribution() {
        try {
            List<SizeDistributionDto> distribution = reportService.getSizeDistribution();
            return ResponseEntity.ok(MessageResponse.success(distribution, "Size distribution retrieved successfully."));
        } catch (Exception e) {
            log.error("Error fetching size distribution", e);
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(MessageResponse.error(HttpStatus.INTERNAL_SERVER_ERROR, "Error fetching size distribution: " + e.getMessage()));
        }
    }

    @GetMapping("/summary/variants")
    public ResponseEntity<MessageResponse<List<VariantSummaryDto>>> getVariantSummaries(
            @RequestParam(required = false) Long categoryId) {
        try {
            List<VariantSummaryDto> summaries = reportService.getVariantSummaries(categoryId);
            return ResponseEntity.ok(MessageResponse.success(summaries, "Variant summaries retrieved successfully."));
        } catch (Exception e) {
            log.error("Error fetching variant summaries", e);
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(MessageResponse.error(HttpStatus.INTERNAL_SERVER_ERROR, "Error fetching variant summaries: " + e.getMessage()));
        }
    }
}
