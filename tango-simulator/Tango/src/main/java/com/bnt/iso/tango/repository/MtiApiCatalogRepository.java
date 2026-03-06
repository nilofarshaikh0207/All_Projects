package com.bnt.iso.tango.repository;

import com.bnt.iso.tango.entity.MtiApiCatalog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface MtiApiCatalogRepository extends JpaRepository<MtiApiCatalog, Long> {
    List<MtiApiCatalog> findAllByOrderByRequestMtiAscApiNameAsc();

    @Query("SELECT m FROM MtiApiCatalog m WHERE UPPER(m.requestMti) = UPPER(:mti) ORDER BY m.apiName ASC")
    List<MtiApiCatalog> findByRequestMtiIgnoreCase(@Param("mti") String mti);

    @Query("SELECT m FROM MtiApiCatalog m WHERE UPPER(m.requestMti) = UPPER(:mti) AND UPPER(m.apiName) = UPPER(:apiName)")
    Optional<MtiApiCatalog> findByRequestMtiAndApiNameIgnoreCase(@Param("mti") String mti,
            @Param("apiName") String apiName);
}
