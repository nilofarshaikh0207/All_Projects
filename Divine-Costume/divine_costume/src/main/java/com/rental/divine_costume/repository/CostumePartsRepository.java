package com.rental.divine_costume.repository;

import com.rental.divine_costume.entity.items.CostumeParts;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CostumePartsRepository extends JpaRepository<CostumeParts, Long> {

    List<CostumeParts> findAllByCostumeId(Long costumeId);

    List<CostumeParts> findAllByCostumeIdAndIsDeletedFalse(Long costumeId);

    @Query("SELECT cp FROM CostumeParts cp WHERE cp.costume.id = :costumeId")
    List<CostumeParts> findByCostumeId(@Param("costumeId") Long costumeId);

    @Query("SELECT cp FROM CostumeParts cp WHERE cp.costume.id IN :costumeIds")
    List<CostumeParts> findByCostumeIdIn(@Param("costumeIds") List<Long> costumeIds);

    void deleteAllByCostumeId(Long costumeId);
}
