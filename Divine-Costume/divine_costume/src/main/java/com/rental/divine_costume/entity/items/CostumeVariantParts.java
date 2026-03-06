package com.rental.divine_costume.entity.items;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

@Entity
@Table(name = "costume_variant_parts")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CostumeVariantParts extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "costume_variant_id", nullable = false)
    private CostumeVariant costumeVariant;

    @Column(name = "part_name", nullable = false, columnDefinition = "TEXT")
    private String partName;

    @Column(name = "part_image", length = 255)
    private String partImage;

    @Column(name = "is_deleted")
    private Boolean isDeleted;
}
