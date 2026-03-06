package com.rental.divine_costume.dto.requestdto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CategoryDto {
    private Long id;
    private String categoryName;
    private String shortCode;
    private Boolean isDeleted;
    private Boolean isActive;
}
