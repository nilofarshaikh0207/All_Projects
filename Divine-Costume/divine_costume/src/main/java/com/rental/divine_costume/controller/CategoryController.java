package com.rental.divine_costume.controller;

import com.rental.divine_costume.dto.requestdto.CategoryDto;
import com.rental.divine_costume.dto.responsedto.CategoryResponseDto;
import com.rental.divine_costume.dto.responsedto.PagedResponse;
import com.rental.divine_costume.messageResponse.MessageResponse;
import com.rental.divine_costume.service.CategoryService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/category")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*")
public class CategoryController {

    private final CategoryService categoryService;

    @GetMapping("/paginated")
    public ResponseEntity<MessageResponse<PagedResponse<CategoryResponseDto>>> findAllPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        PagedResponse<CategoryResponseDto> pagedData = categoryService.findAllPaginated(page, size);
        if (pagedData == null || pagedData.getContent().isEmpty()) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(MessageResponse.error(HttpStatus.NOT_FOUND,
                            "No categories found"));
        }

        return ResponseEntity.ok(MessageResponse.success(pagedData, "Paginated categories found"));
    }

    @PostMapping
    public ResponseEntity<MessageResponse<CategoryResponseDto>> addCategory(@RequestBody CategoryDto dto) {
        CategoryResponseDto categoryResponseDto = categoryService.addCategory(dto);
        if (categoryResponseDto == null) {
            return ResponseEntity
                    .status(HttpStatus.FOUND)
                    .body(MessageResponse.error(HttpStatus.FOUND,
                            "Category already exists with name: " + dto.getCategoryName()));
        }

        return ResponseEntity.ok(MessageResponse.success(categoryResponseDto, "Category added successfully."));
    }

    @GetMapping
    public ResponseEntity<MessageResponse<List<CategoryResponseDto>>> findAll() {
        List<CategoryResponseDto> categoryDtos = categoryService.findAll();
        return ResponseEntity.ok(MessageResponse.success(categoryDtos, "Fetch all categories"));
    }

    @GetMapping("/{categoryId}")
    public ResponseEntity<MessageResponse<CategoryResponseDto>> findById(@PathVariable Long categoryId) {
        CategoryResponseDto categoryDto = categoryService.findById(categoryId);
        if (categoryDto == null) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(MessageResponse.error(HttpStatus.NOT_FOUND,
                            "Category not found with given id: " + categoryId));
        }

        return ResponseEntity.ok(MessageResponse.success(categoryDto, "Fetch category by id: " + categoryId));
    }

    @PutMapping("/{categoryId}")
    public ResponseEntity<MessageResponse<CategoryResponseDto>> updateCategory(
            @PathVariable Long categoryId,
            @RequestBody CategoryDto dto) {

        CategoryResponseDto categoryDto = categoryService.updateCategory(categoryId, dto);

        if (categoryDto == null) {
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(MessageResponse.error(HttpStatus.BAD_REQUEST,
                            "Category update failed with Id: " + categoryId));
        }
        return ResponseEntity.ok(MessageResponse.success(categoryDto,
                "Category updated successfully with Id: " + categoryId));
    }

    @DeleteMapping("/{categoryId}")
    public ResponseEntity<MessageResponse<CategoryResponseDto>> softDeleteCategoryById(@PathVariable Long categoryId) {
        CategoryResponseDto categoryDto = categoryService.softDeleteById(categoryId);
        if (categoryDto == null) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(MessageResponse.error(HttpStatus.NOT_FOUND,
                            "Category not found with given id: " + categoryId));
        }

        return ResponseEntity.ok(MessageResponse.success(categoryDto, "Category deleted by id: " + categoryId));
    }

    @GetMapping("/deleted")
    public ResponseEntity<MessageResponse<List<CategoryResponseDto>>> findAllDeletedCategories() {
        List<CategoryResponseDto> deletedCategories = categoryService.findAllDeleted();
        return ResponseEntity.ok(MessageResponse.success(deletedCategories, "Fetch all deleted categories"));
    }

    @PutMapping("/undelete/{categoryId}")
    public ResponseEntity<MessageResponse<CategoryResponseDto>> undeleteCategoryById(@PathVariable Long categoryId) {
        CategoryResponseDto categoryDto = categoryService.undeleteById(categoryId);
        if (categoryDto == null) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(MessageResponse.error(HttpStatus.NOT_FOUND,
                            "Deleted category not found with given id: " + categoryId));
        }

        return ResponseEntity.ok(MessageResponse.success(categoryDto, "Category restored from bin by id: " + categoryId));
    }
}
