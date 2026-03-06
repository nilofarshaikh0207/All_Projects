package com.rental.divine_costume.entity.items;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Entity
@Table(name = "costume_parts")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CostumeParts extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "costume_id", nullable = false)
    private Costume costume;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "costume_variant_parts_id", nullable = false)
    private CostumeVariantParts costumeVariantParts;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private StatusEnum status = StatusEnum.AVAILABLE;

    @Column(name = "cost_price", precision = 10, scale = 2)
    private BigDecimal costPrice;

    @Column(name = "rental_price", precision = 10, scale = 2)
    private BigDecimal rentalPrice;

    @Column(name = "deposit", precision = 10, scale = 2)
    private BigDecimal deposit;

    @Column(name = "is_deleted")
    private Boolean isDeleted;

}
