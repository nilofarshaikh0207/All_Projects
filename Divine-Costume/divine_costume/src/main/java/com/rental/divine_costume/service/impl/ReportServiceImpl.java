package com.rental.divine_costume.service.impl;

import com.rental.divine_costume.dto.responsedto.CategoryReportResponseDto;
import com.rental.divine_costume.dto.responsedto.CostumeReportResponseDto;
import com.rental.divine_costume.dto.responsedto.ReportSummaryMetrics;
import com.rental.divine_costume.dto.responsedto.VariantReportResponseDto;
import com.rental.divine_costume.entity.items.Category;
import com.rental.divine_costume.entity.items.Costume;
import com.rental.divine_costume.entity.items.CostumeVariant;
import com.rental.divine_costume.entity.items.StatusEnum;
import com.rental.divine_costume.repository.CategoryRepository;
import com.rental.divine_costume.repository.CostumeRepository;
import com.rental.divine_costume.repository.CostumeVariantRepository;
import com.rental.divine_costume.service.ReportService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class ReportServiceImpl implements ReportService {

    private final CategoryRepository categoryRepository;
    private final CostumeVariantRepository costumeVariantRepository;
    private final CostumeRepository costumeRepository;

    // ==================== Category Reports ====================

    @Override
    public List<CategoryReportResponseDto> getAllCategoryReports() {
        log.info("Fetching all category reports");
        List<Category> categories = categoryRepository.findAll();
        return categories.stream()
                .map(this::mapToCategoryReportDto)
                .collect(Collectors.toList());
    }

    @Override
    public CategoryReportResponseDto getCategoryReportById(Long categoryId) {
        log.info("Fetching category report for ID: {}", categoryId);
        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new RuntimeException("Category not found with ID: " + categoryId));
        return mapToCategoryReportDto(category);
    }

    @Override
    public List<CategoryReportResponseDto> getCategoryReportsByStatus(Boolean isActive) {
        log.info("Fetching category reports by active status: {}", isActive);
        List<Category> categories;
        if (isActive != null && isActive) {
            categories = categoryRepository.findAllByIsActiveTrueAndIsDeletedFalse();
        } else if (isActive != null && !isActive) {
            categories = categoryRepository.findAll().stream()
                    .filter(c -> !Boolean.TRUE.equals(c.getIsActive()))
                    .collect(Collectors.toList());
        } else {
            categories = categoryRepository.findAll();
        }
        return categories.stream()
                .map(this::mapToCategoryReportDto)
                .collect(Collectors.toList());
    }

    // ==================== Variant Reports ====================

    @Override
    public List<VariantReportResponseDto> getAllVariantReports() {
        log.info("Fetching all variant reports");
        List<CostumeVariant> variants = costumeVariantRepository.findAll();
        return variants.stream()
                .map(this::mapToVariantReportDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<VariantReportResponseDto> getVariantReportsByCategoryId(Long categoryId) {
        log.info("Fetching variant reports for category ID: {}", categoryId);
        List<CostumeVariant> variants = costumeVariantRepository.findByCategoryId(categoryId);
        return variants.stream()
                .map(this::mapToVariantReportDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<VariantReportResponseDto> getVariantReportsByStatus(Boolean isActive) {
        log.info("Fetching variant reports by active status: {}", isActive);
        List<CostumeVariant> variants = costumeVariantRepository.findAll();
        return variants.stream()
                .filter(v -> isActive == null || isActive.equals(v.getIsActive()))
                .map(this::mapToVariantReportDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<VariantReportResponseDto> getVariantReportsByParts(Integer noOfPieces) {
        log.info("Fetching variant reports by number of pieces: {}", noOfPieces);
        List<CostumeVariant> variants = costumeVariantRepository.findAll();
        return variants.stream()
                .filter(v -> noOfPieces == null || noOfPieces.equals(v.getNoOfPieces()))
                .map(this::mapToVariantReportDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<VariantReportResponseDto> getVariantReportsByColor(String color) {
        log.info("Fetching variant reports by color: {}", color);
        List<CostumeVariant> variants = costumeVariantRepository.findAll();
        return variants.stream()
                .filter(v -> color == null || 
                        (v.getPrimaryColor() != null && v.getPrimaryColor().equalsIgnoreCase(color)) ||
                        (v.getSecondaryColor() != null && v.getSecondaryColor().equalsIgnoreCase(color)) ||
                        (v.getTertiaryColor() != null && v.getTertiaryColor().equalsIgnoreCase(color)))
                .map(this::mapToVariantReportDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<VariantReportResponseDto> getVariantReportsByStyle(String style) {
        log.info("Fetching variant reports by style: {}", style);
        List<CostumeVariant> variants = costumeVariantRepository.findAll();
        return variants.stream()
                .filter(v -> style == null || 
                        (v.getStyle() != null && v.getStyle().toLowerCase().contains(style.toLowerCase())))
                .map(this::mapToVariantReportDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<VariantReportResponseDto> getVariantReportsWithFilters(
            Long categoryId, Boolean isActive, Integer noOfPieces, String color, String style) {
        log.info("Fetching variant reports with filters - categoryId: {}, isActive: {}, noOfPieces: {}, color: {}, style: {}",
                categoryId, isActive, noOfPieces, color, style);
        
        List<CostumeVariant> variants = costumeVariantRepository.findAll();
        
        return variants.stream()
                .filter(v -> categoryId == null || v.getCategory().getId() == (categoryId))
                .filter(v -> isActive == null || isActive.equals(v.getIsActive()))
                .filter(v -> noOfPieces == null || noOfPieces.equals(v.getNoOfPieces()))
                .filter(v -> color == null || 
                        (v.getPrimaryColor() != null && v.getPrimaryColor().equalsIgnoreCase(color)) ||
                        (v.getSecondaryColor() != null && v.getSecondaryColor().equalsIgnoreCase(color)) ||
                        (v.getTertiaryColor() != null && v.getTertiaryColor().equalsIgnoreCase(color)))
                .filter(v -> style == null || 
                        (v.getStyle() != null && v.getStyle().toLowerCase().contains(style.toLowerCase())))
                .map(this::mapToVariantReportDto)
                .collect(Collectors.toList());
    }

    // ==================== Costume Reports ====================

    @Override
    public List<CostumeReportResponseDto> getAllCostumeReports() {
        log.info("Fetching all costume reports");
        List<Costume> costumes = costumeRepository.findAll();
        return costumes.stream()
                .map(this::mapToCostumeReportDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<CostumeReportResponseDto> getCostumeReportsByVariantId(Long variantId) {
        log.info("Fetching costume reports for variant ID: {}", variantId);
        List<Costume> costumes = costumeRepository.findByVariantId(variantId);
        return costumes.stream()
                .map(this::mapToCostumeReportDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<CostumeReportResponseDto> getCostumeReportsBySize(String size) {
        log.info("Fetching costume reports by size: {}", size);
        List<Costume> costumes = costumeRepository.findAll();
        return costumes.stream()
                .filter(c -> size == null || 
                        (c.getSize() != null && c.getSize().equalsIgnoreCase(size)))
                .map(this::mapToCostumeReportDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<CostumeReportResponseDto> getCostumeReportsByStatus(StatusEnum status) {
        log.info("Fetching costume reports by status: {}", status);
        List<Costume> costumes = costumeRepository.findAll();
        return costumes.stream()
                .filter(c -> status == null || status.equals(c.getStatus()))
                .map(this::mapToCostumeReportDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<CostumeReportResponseDto> getCostumeReportsByCategory(Long categoryId) {
        log.info("Fetching costume reports for category ID: {}", categoryId);
        List<Costume> costumes = costumeRepository.findByCategoryId(categoryId);
        return costumes.stream()
                .map(this::mapToCostumeReportDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<CostumeReportResponseDto> getCostumeReportsByPriceRange(
            BigDecimal minPrice, BigDecimal maxPrice) {
        log.info("Fetching costume reports by price range: {} - {}", minPrice, maxPrice);
        List<Costume> costumes = costumeRepository.findAll();
        return costumes.stream()
                .filter(c -> {
                    if (c.getRentalPrice() == null) return false;
                    boolean minCheck = minPrice == null || c.getRentalPrice().compareTo(minPrice) >= 0;
                    boolean maxCheck = maxPrice == null || c.getRentalPrice().compareTo(maxPrice) <= 0;
                    return minCheck && maxCheck;
                })
                .map(this::mapToCostumeReportDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<CostumeReportResponseDto> getCostumeReportsByDeletedStatus(Boolean isDeleted) {
        log.info("Fetching costume reports by deleted status: {}", isDeleted);
        List<Costume> costumes;
        if (Boolean.TRUE.equals(isDeleted)) {
            costumes = costumeRepository.findAllByIsDeletedTrue();
        } else if (Boolean.FALSE.equals(isDeleted)) {
            costumes = costumeRepository.findAllByIsDeletedFalse();
        } else {
            costumes = costumeRepository.findAll();
        }
        return costumes.stream()
                .map(this::mapToCostumeReportDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<CostumeReportResponseDto> getCostumeReportsWithFilters(
            Long variantId, Long categoryId, String size, StatusEnum status,
            BigDecimal minCostPrice, BigDecimal maxCostPrice,
            BigDecimal minRentalPrice, BigDecimal maxRentalPrice,
            BigDecimal minDeposit, BigDecimal maxDeposit,
            Boolean isDeleted, Integer noOfPieces) {
        log.info("Fetching costume reports with detailed filters - noOfPieces: {}", noOfPieces);
        
        List<Costume> costumes = costumeRepository.findAll();
        
        return costumes.stream()
                .filter(c -> variantId == null || c.getCostumeVariant().getId() == (variantId))
                .filter(c -> categoryId == null || c.getCostumeVariant().getCategory().getId() == (categoryId))
                .filter(c -> size == null || (c.getSize() != null && c.getSize().equalsIgnoreCase(size)))
                .filter(c -> status == null || status.equals(c.getStatus()))
                .filter(c -> {
                    if (c.getCostPrice() == null) return minCostPrice == null && maxCostPrice == null;
                    boolean minCheck = minCostPrice == null || c.getCostPrice().compareTo(minCostPrice) >= 0;
                    boolean maxCheck = maxCostPrice == null || c.getCostPrice().compareTo(maxCostPrice) <= 0;
                    return minCheck && maxCheck;
                })
                .filter(c -> {
                    if (c.getRentalPrice() == null) return minRentalPrice == null && maxRentalPrice == null;
                    boolean minCheck = minRentalPrice == null || c.getRentalPrice().compareTo(minRentalPrice) >= 0;
                    boolean maxCheck = maxRentalPrice == null || c.getRentalPrice().compareTo(maxRentalPrice) <= 0;
                    return minCheck && maxCheck;
                })
                .filter(c -> {
                    if (c.getDeposit() == null) return minDeposit == null && maxDeposit == null;
                    boolean minCheck = minDeposit == null || c.getDeposit().compareTo(minDeposit) >= 0;
                    boolean maxCheck = maxDeposit == null || c.getDeposit().compareTo(maxDeposit) <= 0;
                    return minCheck && maxCheck;
                })
                .filter(c -> isDeleted == null || isDeleted.equals(c.getIsDeleted()))
                .filter(c -> noOfPieces == null || noOfPieces.equals(c.getCostumeVariant().getNoOfPieces()))
                .map(this::mapToCostumeReportDto)
                .collect(Collectors.toList());
    }

    @Override
    public com.rental.divine_costume.dto.responsedto.PagedResponse<CostumeReportResponseDto> getPaginatedCostumeReports(
            int page, int size, Long variantId, Long categoryId, String itemSize, StatusEnum status,
            BigDecimal minCostPrice, BigDecimal maxCostPrice,
            BigDecimal minRentalPrice, BigDecimal maxRentalPrice,
            BigDecimal minDeposit, BigDecimal maxDeposit,
            Boolean isDeleted, String search, Integer noOfPieces) {
        
        log.info("Fetching paginated costume reports - page: {}, size: {}, noOfPieces: {}", page, size, noOfPieces);
        
        // Use existing filtering logic
        List<CostumeReportResponseDto> filtered = getCostumeReportsWithFilters(
                variantId, categoryId, itemSize, status,
                minCostPrice, maxCostPrice,
                minRentalPrice, maxRentalPrice,
                minDeposit, maxDeposit, isDeleted, noOfPieces);
        
        // Apply search filter if present
        if (search != null && !search.trim().isEmpty()) {
            String searchLower = search.toLowerCase();
            filtered = filtered.stream()
                    .filter(c -> c.getVariantDescription().toLowerCase().contains(searchLower) ||
                            c.getCategoryName().toLowerCase().contains(searchLower) ||
                            (c.getSize() != null && c.getSize().toLowerCase().contains(searchLower)))
                    .collect(Collectors.toList());
        }
        
        int totalElements = filtered.size();
        int totalPages = (int) Math.ceil((double) totalElements / size);
        int start = page * size;
        int end = Math.min(start + size, totalElements);
        
        List<CostumeReportResponseDto> pagedList = new java.util.ArrayList<>();
        if (start < totalElements) {
            pagedList = filtered.subList(start, end);
        }
        
        return com.rental.divine_costume.dto.responsedto.PagedResponse.<CostumeReportResponseDto>builder()
                .content(pagedList)
                .pageNumber(page)
                .pageSize(size)
                .totalElements(totalElements)
                .totalPages(totalPages)
                .first(page == 0)
                .last(page >= totalPages - 1)
                .empty(pagedList.isEmpty())
                .build();
    }

    // ==================== Summary Reports ====================

    @Override
    public com.rental.divine_costume.dto.responsedto.ReportSummaryMetrics getSummaryMetrics() {
        log.info("Calculating overall summary metrics");
        
        Long totalCostumes = costumeRepository.countByIsDeletedFalse();
        Long availableCount = costumeRepository.countByStatusAndIsDeletedFalse(StatusEnum.AVAILABLE);
        Long rentedCount = costumeRepository.countByStatusAndIsDeletedFalse(StatusEnum.RENTED);
        
        Double availablePercentage = (totalCostumes > 0) ? (availableCount * 100.0 / totalCostumes) : 0.0;
        Double rentedPercentage = (totalCostumes > 0) ? (rentedCount * 100.0 / totalCostumes) : 0.0;
        
        Long totalCategories = categoryRepository.countByIsActiveTrueAndIsDeletedFalse();
        Long totalVariants = costumeVariantRepository.countByIsActiveTrueAndIsDeletedFalse();

        // Calculate Average Pricing
        List<Costume> activeCostumes = costumeRepository.findAllByIsDeletedFalse();
        Double avgCostPrice = activeCostumes.stream()
                .filter(c -> c.getCostPrice() != null)
                .mapToDouble(c -> c.getCostPrice().doubleValue())
                .average().orElse(0.0);
        
        Double avgRentalPrice = activeCostumes.stream()
                .filter(c -> c.getRentalPrice() != null)
                .mapToDouble(c -> c.getRentalPrice().doubleValue())
                .average().orElse(0.0);

        Double utilization = (totalCostumes > 0) ? (rentedCount * 100.0 / totalCostumes) : 0.0;

        // Fetch all for distributions
        List<Costume> allCostumes = costumeRepository.findAll();
        
        java.util.Map<String, Long> statusDist = allCostumes.stream()
                .filter(c -> !Boolean.TRUE.equals(c.getIsDeleted()))
                .collect(Collectors.groupingBy(c -> c.getStatus().name(), Collectors.counting()));

        java.util.Map<Integer, Long> pieceDist = allCostumes.stream()
                .filter(c -> !Boolean.TRUE.equals(c.getIsDeleted()))
                .collect(Collectors.groupingBy(c -> c.getCostumeVariant().getNoOfPieces(), Collectors.counting()));

        Long deletedCount = allCostumes.stream().filter(c -> Boolean.TRUE.equals(c.getIsDeleted())).count();
        Long activeCount = allCostumes.stream().filter(c -> !Boolean.TRUE.equals(c.getIsDeleted())).count();

        return com.rental.divine_costume.dto.responsedto.ReportSummaryMetrics.builder()
                .totalCostumes(totalCostumes.intValue())
                .availableCount(availableCount.intValue())
                .rentedCount(rentedCount.intValue())
                .availablePercentage(Math.round(availablePercentage * 10.0) / 10.0)
                .rentedPercentage(Math.round(rentedPercentage * 10.0) / 10.0)
                .totalCategories(totalCategories.intValue())
                .totalVariants(totalVariants.intValue())
                .avgCostPrice(Math.round(avgCostPrice * 100.0) / 100.0)
                .avgRentalPrice(Math.round(avgRentalPrice * 100.0) / 100.0)
                .utilizationPercentage(Math.round(utilization * 10.0) / 10.0)
                .statusDistribution(statusDist)
                .pieceDistribution(pieceDist)
                .deletedCount(deletedCount)
                .activeCount(activeCount)
                .build();
    }

    @Override
    public List<com.rental.divine_costume.dto.responsedto.CategorySummaryDto> getCategorySummaries() {
        log.info("Fetching category summaries");
        List<Category> categories = categoryRepository.findAllByIsActiveTrueAndIsDeletedFalse();
        
        return categories.stream().map(category -> {
            Integer totalVariants = costumeVariantRepository
                    .countByCategoryIdAndIsActiveTrueAndIsDeletedFalse(category.getId()).intValue();
            
            Integer totalCostumes = costumeRepository
                    .countByCostumeVariant_Category_IdAndIsDeletedFalse(category.getId()).intValue();
            
            Integer availableCount = costumeRepository
                    .countByCostumeVariant_Category_IdAndStatusAndIsDeletedFalse(category.getId(), StatusEnum.AVAILABLE).intValue();
            
            Integer rentedCount = costumeRepository
                    .countByCostumeVariant_Category_IdAndStatusAndIsDeletedFalse(category.getId(), StatusEnum.RENTED).intValue();
            
            Double utilization = (totalCostumes > 0) ? (rentedCount * 100.0 / totalCostumes) : 0.0;
            
            return com.rental.divine_costume.dto.responsedto.CategorySummaryDto.builder()
                    .categoryId(category.getId())
                    .categoryName(category.getCategoryName())
                    .totalVariants(totalVariants)
                    .totalCostumes(totalCostumes)
                    .availableCount(availableCount)
                    .rentedCount(rentedCount)
                    .utilizationPercentage(Math.round(utilization * 10.0) / 10.0)
                    .build();
        }).collect(Collectors.toList());
    }

    @Override
    public List<com.rental.divine_costume.dto.responsedto.TopCategoryDto> getTopCategories(Integer limit) {
        log.info("Fetching top {} categories", limit);
        return categoryRepository.findAllByIsActiveTrueAndIsDeletedFalse().stream()
                .map(category -> {
                    Integer count = costumeRepository
                            .countByCostumeVariant_Category_IdAndIsDeletedFalse(category.getId()).intValue();
                    return new com.rental.divine_costume.dto.responsedto.TopCategoryDto(category.getCategoryName(), count);
                })
                .sorted((a, b) -> b.getCostumeCount().compareTo(a.getCostumeCount()))
                .limit(limit != null ? limit : 5)
                .collect(Collectors.toList());
    }

    @Override
    public List<com.rental.divine_costume.dto.responsedto.SizeDistributionDto> getSizeDistribution() {
        log.info("Calculating size distribution");
        Long totalCostumes = costumeRepository.countByIsDeletedFalse();
        List<String> sizes = costumeRepository.findDistinctSizes();
        
        return sizes.stream().map(size -> {
            Integer count = costumeRepository.countBySizeAndIsDeletedFalse(size).intValue();
            Double percentage = (totalCostumes > 0) ? (count * 100.0 / totalCostumes) : 0.0;
            
            return com.rental.divine_costume.dto.responsedto.SizeDistributionDto.builder()
                    .size(size)
                    .count(count)
                    .percentage(Math.round(percentage * 10.0) / 10.0)
                    .build();
        }).collect(Collectors.toList());
    }

    @Override
    public List<com.rental.divine_costume.dto.responsedto.VariantSummaryDto> getVariantSummaries(Long categoryId) {
        log.info("Fetching variant summaries for category ID: {}", categoryId);
        List<CostumeVariant> variants;
        if (categoryId != null) {
            variants = costumeVariantRepository.findByCategoryIdAndIsActiveTrueAndIsDeletedFalse(categoryId);
        } else {
            variants = costumeVariantRepository.findByIsActiveTrueAndIsDeletedFalse();
        }
        
        return variants.stream().map(variant -> {
            Integer totalCostumes = costumeRepository
                    .countByCostumeVariant_IdAndIsDeletedFalse(variant.getId()).intValue();
            
            Integer availableCount = costumeRepository
                    .countByCostumeVariant_IdAndStatusAndIsDeletedFalse(variant.getId(), StatusEnum.AVAILABLE).intValue();
            
            Integer rentedCount = costumeRepository
                    .countByCostumeVariant_IdAndStatusAndIsDeletedFalse(variant.getId(), StatusEnum.RENTED).intValue();
            
            Double utilization = (totalCostumes > 0) ? (rentedCount * 100.0 / totalCostumes) : 0.0;
            
            return com.rental.divine_costume.dto.responsedto.VariantSummaryDto.builder()
                    .variantId(variant.getId())
                    .variantDescription(variant.getVariantDescription())
                    .categoryName(variant.getCategory().getCategoryName())
                    .totalCostumes(totalCostumes)
                    .availableCount(availableCount)
                    .rentedCount(rentedCount)
                    .utilizationPercentage(Math.round(utilization * 10.0) / 10.0)
                    .build();
        }).collect(Collectors.toList());
    }

    // ==================== Mapper Methods ====================

    private CategoryReportResponseDto mapToCategoryReportDto(Category category) {
        List<CostumeVariant> variantList = category.getVariants();
        if (variantList == null) variantList = new java.util.ArrayList<>();
        
        Long totalVariants = (long) variantList.size();
        Long activeVariants = variantList.stream()
                .filter(v -> Boolean.TRUE.equals(v.getIsActive()))
                .count();
        Long inactiveVariants = totalVariants - activeVariants;

        return CategoryReportResponseDto.builder()
                .categoryId(category.getId())
                .categoryName(category.getCategoryName())
                .shortCode(category.getShortCode())
                .totalCount(totalVariants)
                .activeCount(activeVariants)
                .inactiveCount(inactiveVariants)
                .isActive(category.getIsActive())
                .isDeleted(category.getIsDeleted())
                .build();
    }

    private VariantReportResponseDto mapToVariantReportDto(CostumeVariant variant) {
        List<Costume> costumeList = variant.getCostumes();
        if (costumeList == null) costumeList = new java.util.ArrayList<>();
        
        Long costumeCount = (long) costumeList.size();

        return VariantReportResponseDto.builder()
                .variantId(variant.getId())
                .variantDescription(variant.getVariantDescription())
                .categoryId(variant.getCategory().getId())
                .categoryName(variant.getCategory().getCategoryName())
                .costumeCount(costumeCount)
                .noOfPieces(variant.getNoOfPieces())
                .primaryColor(variant.getPrimaryColor())
                .secondaryColor(variant.getSecondaryColor())
                .tertiaryColor(variant.getTertiaryColor())
                .style(variant.getStyle())
                .isActive(variant.getIsActive())
                .isDeleted(variant.getIsDeleted())
                .build();
    }

    private CostumeReportResponseDto mapToCostumeReportDto(Costume costume) {
        return CostumeReportResponseDto.builder()
                .costumeId(costume.getId())
                .variantId(costume.getCostumeVariant().getId())
                .variantDescription(costume.getCostumeVariant().getVariantDescription())
                .categoryId(costume.getCostumeVariant().getCategory().getId())
                .categoryName(costume.getCostumeVariant().getCategory().getCategoryName())
                .size(costume.getSize())
                .serialNumber(costume.getSerialNumber())
                .costPrice(costume.getCostPrice())
                .rentalPrice(costume.getRentalPrice())
                .deposit(costume.getDeposit())
                .status(costume.getStatus())
                .isDeleted(costume.getIsDeleted())
                .noOfPieces(costume.getCostumeVariant().getNoOfPieces())
                .partNames(costume.getCostumeParts().stream()
                        .map(cp -> cp.getCostumeVariantParts().getPartName())
                        .collect(Collectors.toList()))
                .build();
    }
}
