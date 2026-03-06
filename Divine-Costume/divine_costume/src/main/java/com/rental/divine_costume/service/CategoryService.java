package com.rental.divine_costume.service;

import com.rental.divine_costume.dto.requestdto.CategoryDto;
import com.rental.divine_costume.dto.responsedto.CategoryResponseDto;
import com.rental.divine_costume.dto.responsedto.PagedResponse;

import java.util.List;

public interface CategoryService {

    CategoryResponseDto addCategory(CategoryDto dto);
    
    List<CategoryResponseDto> findAll();
    
    PagedResponse<CategoryResponseDto> findAllPaginated(int page, int size);
    
    CategoryResponseDto findById(Long categoryId);
    
    CategoryResponseDto updateCategory(Long id, CategoryDto dto);
    
    CategoryResponseDto softDeleteById(Long categoryId);
    
    List<CategoryResponseDto> findAllDeleted();
    
    CategoryResponseDto undeleteById(Long categoryId);
}
