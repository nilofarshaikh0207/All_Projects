package com.rental.divine_costume.service;

import com.rental.divine_costume.dto.requestdto.*;
import com.rental.divine_costume.dto.responsedto.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

public interface ItemService {

    // ---------- CATEGORY ----------
    CategoryResponseDto addCategory(CategoryDto dto);
    List<CategoryResponseDto> getAllCategories();
    CategoryResponseDto updateCategory(Long id, CategoryDto dto);
    List<CategoryResponseDto> updateAllCategories(Map<Long, CategoryDto> updates);
    void deleteCategory(Long id);
    void deleteAllCategories();
    void restoreCategory(Long id);

    // ---------- VARIANT ----------
    CostumeVariantResponseDto addVariant(CostumeVariantDto dto);
    List<CostumeVariantResponseDto> getAllVariants();
    CostumeVariantResponseDto updateVariant(Long id, CostumeVariantDto dto);
    List<CostumeVariantResponseDto> updateAllVariants(Map<Long, CostumeVariantDto> updates);
    void deleteVariant(Long id);
    void deleteAllVariants();

    // ---------- COSTUME ----------
    CostumeResponseDto addCostume(CostumeDto dto);
    List<CostumeResponseDto> getAllCostumes();
    CostumeResponseDto updateCostume(Long id, CostumeDto dto);
    List<CostumeResponseDto> updateAllCostumes(Map<Long, CostumeDto> updates);
    void deleteCostume(Long id);
    void deleteAllCostumes();
    void restoreCostume(Long id);

    // ---------- COSTUME PARTS (formerly ITEM) ----------
    CostumePartsResponseDto addCostumeParts(CostumePartsDto dto);
    List<CostumePartsResponseDto> getAllCostumeParts();
    CostumePartsResponseDto updateCostumeParts(Long id, CostumePartsDto dto);
    List<CostumePartsResponseDto> updateAllCostumeParts(Map<Long, CostumePartsDto> updates);
    void deleteCostumeParts(Long id);
    void deleteAllCostumeParts();

    // ---------- VARIANT IMAGE (formerly IMAGE) ----------
    VariantImageResponseDto addVariantImage(CostumeVariantImageDto dto);
    List<VariantImageResponseDto> getAllVariantImages();
    VariantImageResponseDto updateVariantImage(Long id, CostumeVariantImageDto dto);
    List<VariantImageResponseDto> updateAllVariantImages(Map<Long, CostumeVariantImageDto> updates);
    void deleteVariantImage(Long id);
    void deleteAllVariantImages();

    ItemResponseDto updateFullCostume(Long costumeId, ItemRequestDto requestDto);

    // ---------- FULL RESPONSE (JOINED) ----------
    List<ItemResponseDto> getAllCostumeDetails();

    ItemResponseDto addFullCostume(ItemRequestDto requestDto);

    List<ItemResponseDto> parseExcel(MultipartFile file) throws Exception;

    // ---------- UTIL ----------
    Integer getNextSerialNumber(String categoryName, String primaryColor, String secondaryColor, String tertiaryColor, String size);
    List<String> getAllSizes();
    
    // Updated signature for filtering
    PagedResponse<ItemResponseDto> getPaginatedCostumeDetails(int page, int size, String category, String itemSize, String search);

}
