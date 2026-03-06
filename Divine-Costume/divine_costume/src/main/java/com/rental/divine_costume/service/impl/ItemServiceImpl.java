package com.rental.divine_costume.service.impl;

import com.rental.divine_costume.dto.requestdto.*;
import com.rental.divine_costume.dto.responsedto.*;
import com.rental.divine_costume.entity.items.*;
import com.rental.divine_costume.service.ItemService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

import com.rental.divine_costume.mapper.*;
import com.rental.divine_costume.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.web.multipart.MultipartFile;

import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ItemServiceImpl implements ItemService {

    // Repositories
    private final CategoryRepository categoryRepository;
    private final CostumeVariantRepository variantRepository;
    private final CostumeRepository costumeRepository;
    private final CostumePartsRepository costumePartsRepository;
    private final CostumeVariantImageRepository variantImageRepository;
    private final CostumeVariantPartsRepository costumeVariantPartsRepository;

    // Mappers
    private final CategoryMapper categoryMapper;
    private final CostumeVariantMapper variantMapper;
    private final CostumeMapper costumeMapper;
    private final CostumePartsMapper costumePartsMapper;
    private final CostumeVariantImageMapper variantImageMapper;
    private final CostumeVariantPartsMapper costumeVariantPartsMapper;

    // ---------- CATEGORY ----------
    @Override
    public CategoryResponseDto addCategory(CategoryDto dto) {
        Category entity = categoryMapper.toEntity(dto);
        Optional<Category> category = categoryRepository.findByCategoryNameIgnoreCase(dto.getCategoryName());
        if(!category.isEmpty()){
            return null;
        }
        return mapToCategoryResponseDto(categoryRepository.save(entity));
    }

    @Override
    public List<CategoryResponseDto> getAllCategories() {
        return categoryRepository.findAllByIsActiveTrueAndIsDeletedFalse()
                .stream().map(this::mapToCategoryResponseDto)
                .collect(Collectors.toList());
    }

    @Override
    public CategoryResponseDto updateCategory(Long id, CategoryDto dto) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found with ID: " + id));
        categoryMapper.updateEntityFromDto(dto, category);
        return mapToCategoryResponseDto(categoryRepository.save(category));
    }

    @Override
    public List<CategoryResponseDto> updateAllCategories(Map<Long, CategoryDto> updates) {
        return updates.entrySet().stream()
                .map(entry -> updateCategory(entry.getKey(), entry.getValue()))
                .collect(Collectors.toList());
    }

    @Override
    public void deleteCategory(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found with ID: " + id));
        category.setIsDeleted(true);
        category.setIsActive(false);
        categoryRepository.save(category);
    }

    @Override
    public void deleteAllCategories() {
        categoryRepository.deleteAll();
    }

    @Override
    public void restoreCategory(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found with ID: " + id));
        category.setIsDeleted(false);
        category.setIsActive(true);
        categoryRepository.save(category);
    }

    @Override
    public CostumeVariantResponseDto addVariant(CostumeVariantDto dto) {
        CostumeVariant entity = variantMapper.toEntity(dto);
        return mapToVariantResponseDto(variantRepository.save(entity));
    }

    @Override
    public List<CostumeVariantResponseDto> getAllVariants() {
        return variantRepository.findAll()
                .stream().map(this::mapToVariantResponseDto)
                .collect(Collectors.toList());
    }

    @Override
    public CostumeVariantResponseDto updateVariant(Long id, CostumeVariantDto dto) {
        CostumeVariant variant = variantRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Variant not found with ID: " + id));
        variantMapper.updateEntityFromDto(dto, variant);
        return mapToVariantResponseDto(variantRepository.save(variant));
    }

    @Override
    public List<CostumeVariantResponseDto> updateAllVariants(Map<Long, CostumeVariantDto> updates) {
        return updates.entrySet().stream()
                .map(entry -> updateVariant(entry.getKey(), entry.getValue()))
                .collect(Collectors.toList());
    }

    @Override
    public void deleteVariant(Long id) {
        variantRepository.deleteById(id);
    }

    @Override
    public void deleteAllVariants() {
        variantRepository.deleteAll();
    }

    // ---------- COSTUME ----------
    @Override
    public CostumeResponseDto addCostume(CostumeDto dto) {
        Costume entity = costumeMapper.toEntity(dto);
        return mapToCostumeResponseDto(costumeRepository.save(entity));
    }

    @Override
    public List<CostumeResponseDto> getAllCostumes() {
        return costumeRepository.findAll()
                .stream().map(this::mapToCostumeResponseDto)
                .collect(Collectors.toList());
    }

    @Override
    public CostumeResponseDto updateCostume(Long id, CostumeDto dto) {
        Costume costume = costumeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Costume not found with ID: " + id));
        costumeMapper.updateEntityFromDto(dto, costume);
        return mapToCostumeResponseDto(costumeRepository.save(costume));
    }

    @Override
    public List<CostumeResponseDto> updateAllCostumes(Map<Long, CostumeDto> updates) {
        return updates.entrySet().stream()
                .map(entry -> updateCostume(entry.getKey(), entry.getValue()))
                .collect(Collectors.toList());
    }

    @Override
    public void deleteCostume(Long id) {
        costumeRepository.deleteById(id);
    }

    @Override
    public void deleteAllCostumes() {
        costumeRepository.deleteAll();
    }

    @Override
    public void restoreCostume(Long id) {
        Costume costume = costumeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Costume not found with ID: " + id));
        costume.setIsDeleted(false);
        costumeRepository.save(costume);
    }

    // ---------- COSTUME PARTS ----------
    @Override
    public CostumePartsResponseDto addCostumeParts(CostumePartsDto dto) {
        CostumeParts entity = costumePartsMapper.toEntity(dto);
        return mapToCostumePartsResponseDto(costumePartsRepository.save(entity));
    }

    @Override
    public List<CostumePartsResponseDto> getAllCostumeParts() {
        return costumePartsRepository.findAll()
                .stream().map(this::mapToCostumePartsResponseDto)
                .collect(Collectors.toList());
    }

    @Override
    public CostumePartsResponseDto updateCostumeParts(Long id, CostumePartsDto dto) {
        CostumeParts parts = costumePartsRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Parts not found with ID: " + id));
        costumePartsMapper.updateEntityFromDto(dto, parts);
        return mapToCostumePartsResponseDto(costumePartsRepository.save(parts));
    }

    @Override
    public List<CostumePartsResponseDto> updateAllCostumeParts(Map<Long, CostumePartsDto> updates) {
        return updates.entrySet().stream()
                .map(entry -> updateCostumeParts(entry.getKey(), entry.getValue()))
                .collect(Collectors.toList());
    }

    @Override
    public void deleteCostumeParts(Long id) {
        costumePartsRepository.deleteById(id);
    }

    @Override
    public void deleteAllCostumeParts() {
        costumePartsRepository.deleteAll();
    }

    // ---------- VARIANT IMAGE ----------
    @Override
    public VariantImageResponseDto addVariantImage(CostumeVariantImageDto dto) {
        CostumeVariantImage entity = variantImageMapper.toEntity(dto);
        return mapToVariantImageResponseDto(variantImageRepository.save(entity));
    }

    @Override
    public List<VariantImageResponseDto> getAllVariantImages() {
        return variantImageRepository.findAll()
                .stream().map(this::mapToVariantImageResponseDto)
                .collect(Collectors.toList());
    }

    @Override
    public VariantImageResponseDto updateVariantImage(Long id, CostumeVariantImageDto dto) {
        CostumeVariantImage img = variantImageRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Image not found with ID: " + id));
        variantImageMapper.updateEntityFromDto(dto, img);
        return mapToVariantImageResponseDto(variantImageRepository.save(img));
    }

    @Override
    public List<VariantImageResponseDto> updateAllVariantImages(Map<Long, CostumeVariantImageDto> updates) {
        return updates.entrySet().stream()
                .map(entry -> updateVariantImage(entry.getKey(), entry.getValue()))
                .collect(Collectors.toList());
    }

    @Override
    public void deleteVariantImage(Long id) {
        variantImageRepository.deleteById(id);
    }

    @Override
    public void deleteAllVariantImages() {
        variantImageRepository.deleteAll();
    }

    // ---------- FULL FLOW ----------

    @Override
    @Transactional
    public ItemResponseDto addFullCostume(ItemRequestDto requestDto) {
        // 1. Save/Get Category
        Category category = null;
        if (requestDto.getCategory() != null) {
            String catName = requestDto.getCategory().getCategoryName();
            if (catName != null) {
                category = categoryRepository.findByCategoryNameIgnoreCase(catName.trim())
                        .orElseGet(() -> categoryRepository.save(categoryMapper.toEntity(requestDto.getCategory())));
            }
        }

        // 2. Save/Get Variant
        CostumeVariant variant = null;
        if (requestDto.getCostumeVariant() != null) {
            CostumeVariantDto vDto = requestDto.getCostumeVariant();
            if (category != null) vDto.setCategoryId(category.getId());
            variant = variantMapper.toEntity(vDto);
            // Check if exists? For simplicity, we create new or update if ID provided
            variant = variantRepository.save(variant);
        }

        // 3. Save Variant Images
        if (requestDto.getCostumeVariantImages() != null && variant != null) {
             for (CostumeVariantImageDto imgDto : requestDto.getCostumeVariantImages()) {
                 imgDto.setCostumeVariantId(variant.getId());
                 variantImageRepository.save(variantImageMapper.toEntity(imgDto));
             }
        }

        // 4. Save Variant Parts (Config)
        if (requestDto.getCostumeVariantParts() != null && variant != null) {
             for (CostumeVariantPartsDto pDto : requestDto.getCostumeVariantParts()) {
                 pDto.setCostumeVariantId(variant.getId());
                 costumeVariantPartsRepository.save(costumeVariantPartsMapper.toEntity(pDto));
             }
        }

        // 5. Save Costumes
        Costume lastCostume = null;
        if (requestDto.getCostumes() != null && variant != null) {
            for (CostumeDto cDto : requestDto.getCostumes()) {
                cDto.setCostumeVariantId(variant.getId());
                lastCostume = costumeRepository.save(costumeMapper.toEntity(cDto));
                
                // 6. Save Costume Parts (Specific items)
                if (requestDto.getCostumeParts() != null) {
                    for (CostumePartsDto cpDto : requestDto.getCostumeParts()) {
                        // Assuming CostumePartsDto links to CostumeVariantParts
                        cpDto.setCostumeId(lastCostume.getId());
                        costumePartsRepository.save(costumePartsMapper.toEntity(cpDto));
                    }
                }
            }
        }

        // Return the last created costume as response or empty
        return lastCostume != null ? mapToItemResponseDto(lastCostume) : new ItemResponseDto();
    }

    @Override
    @Transactional
    public ItemResponseDto updateFullCostume(Long costumeId, ItemRequestDto requestDto) {
        Costume costume = costumeRepository.findById(costumeId)
                .orElseThrow(() -> new RuntimeException("Costume not found: " + costumeId));

        // Update basic costume fields
        if (requestDto.getCostumes() != null && !requestDto.getCostumes().isEmpty()) {
            CostumeDto cDto = requestDto.getCostumes().get(0); // Assume first one updates current
            costumeMapper.updateEntityFromDto(cDto, costume);
            costume = costumeRepository.save(costume);
        }

        return mapToItemResponseDto(costume);
    }

    @Override
    public List<ItemResponseDto> getAllCostumeDetails() {
         return costumeRepository.findAll().stream()
                 .map(this::mapToItemResponseDto)
                 .collect(Collectors.toList());
    }

    @Override
    public PagedResponse<ItemResponseDto> getPaginatedCostumeDetails(int page, int size, String category, String itemSize, String search) {
         org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(page, size);
         
         // Using cleaned inputs
         String cat = (category == null || "null".equals(category)) ? "" : category;
         String sz = (itemSize == null || "null".equals(itemSize)) ? "" : itemSize;
         String sch = (search == null || "null".equals(search)) ? "" : search;

         org.springframework.data.domain.Page<Costume> costumePage = costumeRepository.findByFilters(cat, sz, sch, pageable);

         List<ItemResponseDto> content = costumePage.getContent().stream()
                 .map(this::mapToItemResponseDto)
                 .collect(Collectors.toList());
         
         return PagedResponse.<ItemResponseDto>builder()
                .content(content)
                .pageNumber(costumePage.getNumber())
                .pageSize(costumePage.getSize())
                .totalElements(costumePage.getTotalElements())
                .totalPages(costumePage.getTotalPages())
                .first(costumePage.isFirst())
                .last(costumePage.isLast())
                .empty(costumePage.isEmpty())
                .build();
    }

    @Override
    public List<String> getAllSizes() {
        return costumeRepository.findAllSizes();
    }

    @Override
    public Integer getNextSerialNumber(String categoryName, String primaryColor, String secondaryColor, String tertiaryColor, String size) {
        return costumeRepository.findMaxSerialNumber(categoryName, primaryColor, secondaryColor, tertiaryColor, size) + 1;
    }

    @Override
    public List<ItemResponseDto> parseExcel(MultipartFile file) throws Exception {
        // Not implemented for new schema yet
        return new ArrayList<>();
    }

    // ---------- HELPERS ----------
    
    private CategoryResponseDto mapToCategoryResponseDto(Category entity) {
        // Need a manually mapped DTO or use mapper
        // CategoryResponseDto fields: id, categoryName, categoryDescription (missing in entity), shortCode
        CategoryResponseDto dto = new CategoryResponseDto();
        dto.setId(entity.getId());
        dto.setCategoryName(entity.getCategoryName());
        dto.setShortCode(entity.getShortCode());
        // dto.setCategoryDescription(null); // Missing
        return dto;
    }

    private CostumeVariantResponseDto mapToVariantResponseDto(CostumeVariant entity) {
        CostumeVariantResponseDto dto = new CostumeVariantResponseDto();
        dto.setId(entity.getId());
        dto.setVariantDescription(entity.getVariantDescription());
        dto.setStyle(entity.getStyle());
        dto.setPrimaryColor(entity.getPrimaryColor());
        dto.setSecondaryColor(entity.getSecondaryColor());
        dto.setTertiaryColor(entity.getTertiaryColor());
        dto.setNoOfPieces(entity.getNoOfPieces());
//        if (entity.getCategory() != null) {
//            dto.setCategoryId(entity.getCategory().getId());
//            dto.setCategoryName(entity.getCategory().getCategoryName());
//        }
        return dto;
    }

    private CostumeResponseDto mapToCostumeResponseDto(Costume entity) {
        CostumeResponseDto dto = new CostumeResponseDto();
        dto.setId(entity.getId());
        dto.setCostumeVariantId(entity.getCostumeVariant().getId());
        dto.setSize(entity.getSize());
        dto.setSerialNumber(entity.getSerialNumber());
        dto.setCostPrice(entity.getCostPrice());
        dto.setRentalPrice(entity.getRentalPrice());
        dto.setDeposit(entity.getDeposit());
        dto.setStatus(entity.getStatus());
        return dto;
    }

     private CostumePartsResponseDto mapToCostumePartsResponseDto(CostumeParts entity) {
        CostumePartsResponseDto dto = new CostumePartsResponseDto();
        dto.setId(entity.getId());
        dto.setCostumeId(entity.getCostume().getId());
        
        if (entity.getCostumeVariantParts() != null) {
            dto.setCostumeVariantPartsId(entity.getCostumeVariantParts().getId());
            dto.setPartName(entity.getCostumeVariantParts().getPartName());
        }
        
        dto.setCostPrice(entity.getCostPrice());
        dto.setRentalPrice(entity.getRentalPrice());
        dto.setDeposit(entity.getDeposit());
        dto.setIsDeleted(entity.getIsDeleted());
        
        return dto;
    }

    private VariantImageResponseDto mapToVariantImageResponseDto(CostumeVariantImage entity) {
        CostumeVariantImageDto dto = new CostumeVariantImageDto();
        // Return dto mapped from entity... Wait, method return type is VariantImageResponseDto
        // Let's use correct DTO
        VariantImageResponseDto responseDto = new VariantImageResponseDto();
        responseDto.setId(entity.getId());
        responseDto.setImage1(entity.getImage1());
        responseDto.setImage2(entity.getImage2());
        responseDto.setImage3(entity.getImage3());
        return responseDto;
    }

    private ItemResponseDto mapToItemResponseDto(Costume costume) {
        ItemResponseDto dto = new ItemResponseDto();
        dto.setCostumeId(costume.getId());
        dto.setSize(costume.getSize());
        dto.setSerialNumber(costume.getSerialNumber());
        // Map prices
        dto.setPurchasePrice(costume.getCostPrice());
        dto.setRentalPricePerDay(costume.getRentalPrice());
        dto.setDeposit(costume.getDeposit());
        dto.setStatus(costume.getStatus());
        
        CostumeVariant variant = costume.getCostumeVariant();
        if (variant != null) {
            dto.setVariantId(variant.getId());
            dto.setVariantDescription(variant.getVariantDescription());
            dto.setStyle(variant.getStyle());
            dto.setPrimaryColor(variant.getPrimaryColor());
            dto.setSecondaryColor(variant.getSecondaryColor());
            dto.setTertiaryColor(variant.getTertiaryColor());
            
            if (variant.getCategory() != null) {
                dto.setCategoryId(variant.getCategory().getId());
                dto.setCategoryName(variant.getCategory().getCategoryName());
            }
            // Map aggregated images
            // ...
        }
        return dto;
    }
}