package com.rental.divine_costume.repository;

import com.rental.divine_costume.entity.items.CostumeVariantImage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CostumeVariantImageRepository extends JpaRepository<CostumeVariantImage, Long> {
    List<CostumeVariantImage> findAllByCostumeVariantId(Long costumeVariantId);

    List<CostumeVariantImage> findAllByCostumeVariantIdAndIsDeletedFalse(Long costumeVariantId);

    void deleteAllByCostumeVariantId(Long costumeVariantId);

    CostumeVariantImage findByCostumeVariantId(Long costumeVariantId);

    List<CostumeVariantImage> findAllByCostumeVariantIdIn(List<Long> variantIds);
}
