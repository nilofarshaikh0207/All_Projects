package com.rental.divine_costume.repository;

import com.rental.divine_costume.entity.items.CostumeVariantParts;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CostumeVariantPartsRepository extends JpaRepository<CostumeVariantParts, Long> {

    List<CostumeVariantParts> findAllByCostumeVariantId(Long costumeVariantId);

    List<CostumeVariantParts> findAllByCostumeVariantIdAndIsDeletedFalse(Long costumeVariantId);

    @Query("SELECT vcp FROM CostumeVariantParts vcp WHERE vcp.costumeVariant.id = :variantId AND vcp.partName = :partName")
    Optional<CostumeVariantParts> findByCostumeVariantIdAndPartName(@Param("variantId") Long variantId,
            @Param("partName") String partName);

    void deleteAllByCostumeVariantId(Long costumeVariantId);

    List<CostumeVariantParts> findAllByCostumeVariantIdIn(List<Long> variantIds);
}
