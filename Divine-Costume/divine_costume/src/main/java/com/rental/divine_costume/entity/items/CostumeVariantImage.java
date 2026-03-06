package com.rental.divine_costume.entity.items;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "costume_variant_image")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CostumeVariantImage extends BaseEntity {

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "costume_variant_id", nullable = false)
    private CostumeVariant costumeVariant;

    @Column(name = "image1", length = 255, nullable = true)
    private String image1;

    @Column(name = "image2", length = 255, nullable = true)
    private String image2;

    @Column(name = "image3", length = 255, nullable = true)
    private String image3;

    @Column(name = "is_deleted")
    private Boolean isDeleted;
}
