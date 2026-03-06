package com.bnt.iso.tango.repository;

import com.bnt.iso.tango.entity.IsoMessageResponse;
import jakarta.transaction.Transactional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface IsoMessageResponseRepository extends JpaRepository<IsoMessageResponse, Long> {
    @Transactional
    void deleteAllByMti(String mti);

    List<IsoMessageResponse> findAllByMti(String mti);

    List<IsoMessageResponse> getAllByMti(String mti);

    @Query("SELECT r FROM IsoMessageResponse r WHERE UPPER(r.mti) = UPPER(:mti)")
    List<IsoMessageResponse> findAllByMtiIgnoreCase(@Param("mti") String mti);
}
