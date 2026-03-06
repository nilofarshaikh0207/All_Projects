package com.bnt.bcp.repository;

import jakarta.transaction.Transactional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.bnt.bcp.entity.Currency;

import java.util.List;
import java.util.Optional;

@Repository
public interface CurrencyRepository extends JpaRepository<Currency, Integer> {

    boolean existsByCode(String code);

    boolean existsByIsoCode(String isoCode);

    @Query("SELECT c FROM Currency c WHERE c.code = :code AND c.deleted = '0'")
    Optional<Currency> findByCode(@Param("code") String code);

    @Query("SELECT c FROM Currency c where c.active = '1' and c.deleted = '0'")
    List<Currency> findAllCurrenciesIdAndCode();

    @Modifying
    @Transactional
    @Query("UPDATE Currency c SET c.deleted = '1' , c.updatedOn = CURRENT_TIMESTAMP WHERE c.id = :id")
    void softDeleteById(Integer id);
}
