package com.rental.divine_costume.dto.responsedto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CategoryResponseDto {
    private Long id;
    private String categoryName;
    private String shortCode;
    private Boolean isDeleted;
    private Boolean isActive;
}
