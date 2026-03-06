package com.bnt.iso.tango.repository;

import com.bnt.iso.tango.entity.IsoMessageRequest;
import jakarta.transaction.Transactional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface IsoMessageRequestRepository extends JpaRepository<IsoMessageRequest, Long> {
    @Transactional
    void deleteAllByMti(String mti);

    List<IsoMessageRequest> getAllByMti(String mti);

    List<IsoMessageRequest> findAllByMti(String mti);

    @Query("SELECT r FROM IsoMessageRequest r WHERE UPPER(r.mti) = UPPER(:mti)")
    List<IsoMessageRequest> findAllByMtiIgnoreCase(@Param("mti") String mti);
}
