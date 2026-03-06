package com.rental.divine_costume.controller;

import com.rental.divine_costume.dto.requestdto.*;
import com.rental.divine_costume.dto.responsedto.*;
import com.rental.divine_costume.messageResponse.MessageResponse;
import com.rental.divine_costume.service.ItemService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/items")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:4200")
public class ItemController {

    private final ItemService itemService;

    @PostMapping("/upload")
    public ResponseEntity<MessageResponse<List<ItemResponseDto>>> uploadExcel(@RequestParam("file") MultipartFile file) {
        try {
            if (file.isEmpty() || (!file.getOriginalFilename().endsWith(".xlsx") && !file.getOriginalFilename().endsWith(".xls"))) {
                return ResponseEntity
                        .status(HttpStatus.BAD_REQUEST)
                        .body(MessageResponse.error(HttpStatus.BAD_REQUEST, "Please upload a valid Excel file (.xlsx or .xls)."));
            }

            List<ItemResponseDto> parsedItems = itemService.parseExcel(file);
            return ResponseEntity.ok(MessageResponse.success(parsedItems, "Excel parsed successfully."));

        } catch (Exception e) {
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(MessageResponse.error(HttpStatus.INTERNAL_SERVER_ERROR, "Error processing Excel: " + e.getMessage()));
        }
    }

    @PostMapping("/add-full")
    public ItemResponseDto addFullCostume(@RequestBody ItemRequestDto requestDto) {
        return itemService.addFullCostume(requestDto);
    }

    @RequestMapping(value = "/update-full/{costumeId}", method = {RequestMethod.PUT, RequestMethod.PATCH})
    public ResponseEntity<MessageResponse<ItemResponseDto>> updateFullCostume(
            @PathVariable Long costumeId,
            @RequestBody ItemRequestDto requestDto) {
        try {
            ItemResponseDto updated = itemService.updateFullCostume(costumeId, requestDto);
            return ResponseEntity.ok(MessageResponse.success(updated, "Full costume updated successfully. Only provided fields were updated."));
        } catch (RuntimeException e) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(MessageResponse.error(HttpStatus.NOT_FOUND, e.getMessage()));
        }
    }

    @GetMapping("/getAll")
    public ResponseEntity<List<ItemResponseDto>> getAllItems() {
        return ResponseEntity.ok(itemService.getAllCostumeDetails());
    }

    @GetMapping("/getAllPaginated")
    public ResponseEntity<MessageResponse<PagedResponse<ItemResponseDto>>> getAllItemsPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String itemSize,
            @RequestParam(required = false) String search
    ) {
        PagedResponse<ItemResponseDto> pagedData = itemService.getPaginatedCostumeDetails(page, size, category, itemSize, search);
        return ResponseEntity.ok(MessageResponse.success(pagedData, "Items fetched successfully."));
    }

    @GetMapping("/sizes")
    public ResponseEntity<List<String>> getAllSizes() {
        return ResponseEntity.ok(itemService.getAllSizes());
    }

    @GetMapping("/next-serial")
    public ResponseEntity<Integer> getNextSerial(
            @RequestParam String categoryName,
            @RequestParam String primaryColor,
            @RequestParam(required = false) String secondaryColor,
            @RequestParam(required = false) String tertiaryColor,
            @RequestParam String size
    ) {
        Integer next = itemService.getNextSerialNumber(categoryName, primaryColor, secondaryColor, tertiaryColor, size);
        return ResponseEntity.ok(next);
    }

    // ========== CATEGORY ENDPOINTS ==========

    @PostMapping("/category")
    public ResponseEntity<MessageResponse<CategoryResponseDto>> addCategory(@RequestBody CategoryDto dto){
        CategoryResponseDto categoryResponseDto = itemService.addCategory(dto);
        if (categoryResponseDto == null)
            return ResponseEntity.ok(MessageResponse.error(null, "Category already exists."));

        return ResponseEntity.ok(MessageResponse.success(categoryResponseDto, "Category added successfully."));
    }

    @RequestMapping(value = "/category/{id}", method = {RequestMethod.PUT, RequestMethod.PATCH})
    public ResponseEntity<MessageResponse<CategoryResponseDto>> updateCategory(
            @PathVariable Long id,
            @RequestBody CategoryDto dto) {
        try {
            CategoryResponseDto updated = itemService.updateCategory(id, dto);
            return ResponseEntity.ok(MessageResponse.success(updated, "Category updated successfully. Only provided fields were updated."));
        } catch (RuntimeException e) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(MessageResponse.error(HttpStatus.NOT_FOUND, e.getMessage()));
        }
    }

    @PutMapping("/category/update-all")
    public ResponseEntity<MessageResponse<List<CategoryResponseDto>>> updateAllCategories(
            @RequestBody Map<Long, CategoryDto> updates) {
        try {
            List<CategoryResponseDto> updated = itemService.updateAllCategories(updates);
            return ResponseEntity.ok(MessageResponse.success(updated, "All categories updated successfully."));
        } catch (Exception e) {
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(MessageResponse.error(HttpStatus.INTERNAL_SERVER_ERROR, "Error updating categories: " + e.getMessage()));
        }
    }

    @DeleteMapping("/category/{id}")
    public ResponseEntity<MessageResponse<String>> deleteCategory(@PathVariable Long id) {
        try {
            itemService.deleteCategory(id);
            return ResponseEntity.ok(MessageResponse.success("Category with ID " + id + " has been deleted.", "Category deleted successfully."));
        } catch (RuntimeException e) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(MessageResponse.error(HttpStatus.NOT_FOUND, e.getMessage()));
        }
    }

    @DeleteMapping("/category/delete-all")
    public ResponseEntity<MessageResponse<String>> deleteAllCategories() {
        try {
            itemService.deleteAllCategories();
            return ResponseEntity.ok(MessageResponse.success("All categories have been deleted.", "All categories deleted successfully."));
        } catch (Exception e) {
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(MessageResponse.error(HttpStatus.INTERNAL_SERVER_ERROR, "Error deleting categories: " + e.getMessage()));
        }
    }

    @PutMapping("/category/restore/{id}")
    public ResponseEntity<MessageResponse<String>> restoreCategory(@PathVariable Long id) {
        try {
            itemService.restoreCategory(id);
            return ResponseEntity.ok(MessageResponse.success("Category with ID " + id + " has been restored.", "Category restored successfully."));
        } catch (RuntimeException e) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(MessageResponse.error(HttpStatus.NOT_FOUND, e.getMessage()));
        }
    }

    // ========== VARIANT ENDPOINTS ==========

    @RequestMapping(value = "/variant/{id}", method = {RequestMethod.PUT, RequestMethod.PATCH})
    public ResponseEntity<MessageResponse<CostumeVariantResponseDto>> updateVariant(
            @PathVariable Long id,
            @RequestBody CostumeVariantDto dto) {
        try {
            CostumeVariantResponseDto updated = itemService.updateVariant(id, dto);
            return ResponseEntity.ok(MessageResponse.success(updated, "Variant updated successfully. Only provided fields were updated."));
        } catch (RuntimeException e) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(MessageResponse.error(HttpStatus.NOT_FOUND, e.getMessage()));
        }
    }

    @PutMapping("/variant/update-all")
    public ResponseEntity<MessageResponse<List<CostumeVariantResponseDto>>> updateAllVariants(
            @RequestBody Map<Long, CostumeVariantDto> updates) {
        try {
            List<CostumeVariantResponseDto> updated = itemService.updateAllVariants(updates);
            return ResponseEntity.ok(MessageResponse.success(updated, "All variants updated successfully."));
        } catch (Exception e) {
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(MessageResponse.error(HttpStatus.INTERNAL_SERVER_ERROR, "Error updating variants: " + e.getMessage()));
        }
    }

    @DeleteMapping("/variant/{id}")
    public ResponseEntity<MessageResponse<String>> deleteVariant(@PathVariable Long id) {
        try {
            itemService.deleteVariant(id);
            return ResponseEntity.ok(MessageResponse.success("Variant with ID " + id + " has been deleted.", "Variant deleted successfully."));
        } catch (RuntimeException e) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(MessageResponse.error(HttpStatus.NOT_FOUND, e.getMessage()));
        }
    }

    @DeleteMapping("/variant/delete-all")
    public ResponseEntity<MessageResponse<String>> deleteAllVariants() {
        try {
            itemService.deleteAllVariants();
            return ResponseEntity.ok(MessageResponse.success("All variants have been deleted.", "All variants deleted successfully."));
        } catch (Exception e) {
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(MessageResponse.error(HttpStatus.INTERNAL_SERVER_ERROR, "Error deleting variants: " + e.getMessage()));
        }
    }

    // ========== COSTUME ENDPOINTS ==========

    @RequestMapping(value = "/costume/{id}", method = {RequestMethod.PUT, RequestMethod.PATCH})
    public ResponseEntity<MessageResponse<CostumeResponseDto>> updateCostume(
            @PathVariable Long id,
            @RequestBody CostumeDto dto) {
        try {
            CostumeResponseDto updated = itemService.updateCostume(id, dto);
            return ResponseEntity.ok(MessageResponse.success(updated, "Costume updated successfully. Only provided fields were updated."));
        } catch (RuntimeException e) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(MessageResponse.error(HttpStatus.NOT_FOUND, e.getMessage()));
        }
    }

    @PutMapping("/costume/update-all")
    public ResponseEntity<MessageResponse<List<CostumeResponseDto>>> updateAllCostumes(
            @RequestBody Map<Long, CostumeDto> updates) {
        try {
            List<CostumeResponseDto> updated = itemService.updateAllCostumes(updates);
            return ResponseEntity.ok(MessageResponse.success(updated, "All costumes updated successfully."));
        } catch (Exception e) {
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(MessageResponse.error(HttpStatus.INTERNAL_SERVER_ERROR, "Error updating costumes: " + e.getMessage()));
        }
    }

    @DeleteMapping("/costume/{id}")
    public ResponseEntity<MessageResponse<String>> deleteCostume(@PathVariable Long id) {
        try {
            itemService.deleteCostume(id);
            return ResponseEntity.ok(MessageResponse.success("Costume with ID " + id + " has been deleted.", "Costume deleted successfully."));
        } catch (RuntimeException e) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(MessageResponse.error(HttpStatus.NOT_FOUND, e.getMessage()));
        }
    }

    @DeleteMapping("/costume/delete-all")
    public ResponseEntity<MessageResponse<String>> deleteAllCostumes() {
        try {
            itemService.deleteAllCostumes();
            return ResponseEntity.ok(MessageResponse.success("All costumes have been deleted.", "All costumes deleted successfully."));
        } catch (Exception e) {
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(MessageResponse.error(HttpStatus.INTERNAL_SERVER_ERROR, "Error deleting costumes: " + e.getMessage()));
        }
    }

    @PutMapping("/costume/restore/{id}")
    public ResponseEntity<MessageResponse<String>> restoreCostume(@PathVariable Long id) {
        try {
            itemService.restoreCostume(id);
            return ResponseEntity.ok(MessageResponse.success("Costume with ID " + id + " has been restored.", "Costume restored successfully."));
        } catch (RuntimeException e) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(MessageResponse.error(HttpStatus.NOT_FOUND, e.getMessage()));
        }
    }

    // ========== COSTUME PARTS ENDPOINTS (formerly ITEM) ==========

    @RequestMapping(value = "/item/{id}", method = {RequestMethod.PUT, RequestMethod.PATCH})
    public ResponseEntity<MessageResponse<CostumePartsResponseDto>> updateCostumeParts(
            @PathVariable Long id,
            @RequestBody CostumePartsDto dto) {
        try {
            CostumePartsResponseDto updated = itemService.updateCostumeParts(id, dto);
            return ResponseEntity.ok(MessageResponse.success(updated, "Costume parts updated successfully. Only provided fields were updated."));
        } catch (RuntimeException e) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(MessageResponse.error(HttpStatus.NOT_FOUND, e.getMessage()));
        }
    }

    @PutMapping("/item/update-all")
    public ResponseEntity<MessageResponse<List<CostumePartsResponseDto>>> updateAllCostumeParts(
            @RequestBody Map<Long, CostumePartsDto> updates) {
        try {
            List<CostumePartsResponseDto> updated = itemService.updateAllCostumeParts(updates);
            return ResponseEntity.ok(MessageResponse.success(updated, "All costume parts updated successfully."));
        } catch (Exception e) {
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(MessageResponse.error(HttpStatus.INTERNAL_SERVER_ERROR, "Error updating costume parts: " + e.getMessage()));
        }
    }

    @DeleteMapping("/item/{id}")
    public ResponseEntity<MessageResponse<String>> deleteCostumeParts(@PathVariable Long id) {
        try {
            itemService.deleteCostumeParts(id);
            return ResponseEntity.ok(MessageResponse.success("Costume parts with ID " + id + " has been deleted.", "Costume parts deleted successfully."));
        } catch (RuntimeException e) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(MessageResponse.error(HttpStatus.NOT_FOUND, e.getMessage()));
        }
    }

    @DeleteMapping("/item/delete-all")
    public ResponseEntity<MessageResponse<String>> deleteAllCostumeParts() {
        try {
            itemService.deleteAllCostumeParts();
            return ResponseEntity.ok(MessageResponse.success("All costume parts have been deleted.", "All costume parts deleted successfully."));
        } catch (Exception e) {
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(MessageResponse.error(HttpStatus.INTERNAL_SERVER_ERROR, "Error deleting costume parts: " + e.getMessage()));
        }
    }

    // ========== VARIANT IMAGE ENDPOINTS (formerly IMAGE) ==========

    @RequestMapping(value = "/image/{id}", method = {RequestMethod.PUT, RequestMethod.PATCH})
    public ResponseEntity<MessageResponse<VariantImageResponseDto>> updateVariantImage(
            @PathVariable Long id,
            @RequestBody CostumeVariantImageDto dto) {
        try {
            VariantImageResponseDto updated = itemService.updateVariantImage(id, dto);
            return ResponseEntity.ok(MessageResponse.success(updated, "Image updated successfully. Only provided fields were updated."));
        } catch (RuntimeException e) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(MessageResponse.error(HttpStatus.NOT_FOUND, e.getMessage()));
        }
    }

    @PutMapping("/image/update-all")
    public ResponseEntity<MessageResponse<List<VariantImageResponseDto>>> updateAllVariantImages(
            @RequestBody Map<Long, CostumeVariantImageDto> updates) {
        try {
            List<VariantImageResponseDto> updated = itemService.updateAllVariantImages(updates);
            return ResponseEntity.ok(MessageResponse.success(updated, "All images updated successfully."));
        } catch (Exception e) {
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(MessageResponse.error(HttpStatus.INTERNAL_SERVER_ERROR, "Error updating images: " + e.getMessage()));
        }
    }

    @DeleteMapping("/image/{id}")
    public ResponseEntity<MessageResponse<String>> deleteVariantImage(@PathVariable Long id) {
        try {
            itemService.deleteVariantImage(id);
            return ResponseEntity.ok(MessageResponse.success("Image with ID " + id + " has been deleted.", "Image deleted successfully."));
        } catch (RuntimeException e) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(MessageResponse.error(HttpStatus.NOT_FOUND, e.getMessage()));
        }
    }

    @DeleteMapping("/image/delete-all")
    public ResponseEntity<MessageResponse<String>> deleteAllVariantImages() {
        try {
            itemService.deleteAllVariantImages();
            return ResponseEntity.ok(MessageResponse.success("All images have been deleted.", "All images deleted successfully."));
        } catch (Exception e) {
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(MessageResponse.error(HttpStatus.INTERNAL_SERVER_ERROR, "Error deleting images: " + e.getMessage()));
        }
    }
}
