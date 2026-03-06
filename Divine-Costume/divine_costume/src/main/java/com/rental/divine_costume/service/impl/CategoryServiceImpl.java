package com.rental.divine_costume.service.impl;

import com.rental.divine_costume.dto.requestdto.CategoryDto;
import com.rental.divine_costume.dto.responsedto.CategoryResponseDto;
import com.rental.divine_costume.dto.responsedto.PagedResponse;
import com.rental.divine_costume.entity.items.Category;
import com.rental.divine_costume.mapper.CategoryMapper;
import com.rental.divine_costume.repository.CategoryRepository;
import com.rental.divine_costume.service.CategoryService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;
    private final CategoryMapper categoryMapper;

    @Override
    public CategoryResponseDto addCategory(CategoryDto dto) {
        log.info("Adding new category: {}", dto.getCategoryName());
        Optional<Category> existingCategory = categoryRepository.findByCategoryNameIgnoreCase(dto.getCategoryName());
        if (existingCategory.isPresent()) {
            log.warn("Category already exists with name: {}", dto.getCategoryName());
            return null;
        }
        Category entity = categoryMapper.toEntity(dto);
        entity.setIsActive(true);
        entity.setIsDeleted(false);
        Category saved = categoryRepository.save(entity);
        log.info("Category created successfully with ID: {}", saved.getId());
        return mapToCategoryResponseDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CategoryResponseDto> findAll() {
        log.info("Fetching all active categories");
        return categoryRepository.findAllByIsActiveTrueAndIsDeletedFalseOrderByIdDesc()
                .stream()
                .map(this::mapToCategoryResponseDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<CategoryResponseDto> findAllPaginated(int page, int size) {
        log.info("Fetching paginated categories - page: {}, size: {}", page, size);
        Pageable pageable = PageRequest.of(page, size, Sort.by("id").descending());
        Page<Category> categoryPage = categoryRepository.findAllByIsDeletedFalse(pageable);

        List<CategoryResponseDto> content = categoryPage.getContent()
                .stream()
                .map(this::mapToCategoryResponseDto)
                .collect(Collectors.toList());

        return PagedResponse.<CategoryResponseDto>builder()
                .content(content)
                .pageNumber(categoryPage.getNumber())
                .pageSize(categoryPage.getSize())
                .totalElements(categoryPage.getTotalElements())
                .totalPages(categoryPage.getTotalPages())
                .first(categoryPage.isFirst())
                .last(categoryPage.isLast())
                .empty(categoryPage.isEmpty())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public CategoryResponseDto findById(Long categoryId) {
        log.info("Fetching category by ID: {}", categoryId);
        Optional<Category> category = categoryRepository.findById(categoryId);
        return category.map(this::mapToCategoryResponseDto).orElse(null);
    }

    @Override
    public CategoryResponseDto updateCategory(Long id, CategoryDto dto) {
        log.info("Updating category with ID: {}", id);
        Optional<Category> categoryOpt = categoryRepository.findById(id);
        if (categoryOpt.isEmpty()) {
            log.warn("Category not found with ID: {}", id);
            return null;
        }
        Category category = categoryOpt.get();
        categoryMapper.updateEntityFromDto(dto, category);
        Category updated = categoryRepository.save(category);
        log.info("Category updated successfully with ID: {}", updated.getId());
        return mapToCategoryResponseDto(updated);
    }

    @Override
    public CategoryResponseDto softDeleteById(Long categoryId) {
        log.info("Soft deleting category with ID: {}", categoryId);
        Optional<Category> categoryOpt = categoryRepository.findById(categoryId);
        if (categoryOpt.isEmpty()) {
            log.warn("Category not found with ID: {}", categoryId);
            return null;
        }
        Category category = categoryOpt.get();
        category.setIsDeleted(true);
        category.setIsActive(false);
        Category deleted = categoryRepository.save(category);
        log.info("Category soft deleted successfully with ID: {}", deleted.getId());
        return mapToCategoryResponseDto(deleted);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CategoryResponseDto> findAllDeleted() {
        log.info("Fetching all deleted categories");
        return categoryRepository.findAll()
                .stream()
                .filter(category -> Boolean.TRUE.equals(category.getIsDeleted()))
                .map(this::mapToCategoryResponseDto)
                .collect(Collectors.toList());
    }

    @Override
    public CategoryResponseDto undeleteById(Long categoryId) {
        log.info("Restoring category from bin with ID: {}", categoryId);
        Optional<Category> categoryOpt = categoryRepository.findById(categoryId);
        if (categoryOpt.isEmpty() || !Boolean.TRUE.equals(categoryOpt.get().getIsDeleted())) {
            log.warn("Deleted category not found with ID: {}", categoryId);
            return null;
        }
        Category category = categoryOpt.get();
        category.setIsDeleted(false);
        category.setIsActive(true);
        Category restored = categoryRepository.save(category);
        log.info("Category restored successfully with ID: {}", restored.getId());
        return mapToCategoryResponseDto(restored);
    }

    private CategoryResponseDto mapToCategoryResponseDto(Category entity) {
        CategoryResponseDto dto = new CategoryResponseDto();
        dto.setId(entity.getId());
        dto.setCategoryName(entity.getCategoryName());
        dto.setShortCode(entity.getShortCode());
        dto.setIsActive(entity.getIsActive());
        dto.setIsDeleted(entity.getIsDeleted());
        return dto;
    }
}
