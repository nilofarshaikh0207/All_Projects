package com.bnt.iso.tango.repository;

import com.bnt.iso.tango.entity.MtiHistory;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDateTime;
import java.util.List;

public interface MtiHistoryRepository extends JpaRepository<MtiHistory, Long> {

    List<MtiHistory> findAllByMtiOrderByCreatedAtDesc(String mti);

    List<MtiHistory> findAllByStatusIgnoreCase(String status);

    List<MtiHistory> findAllByMti(String mti);

    // Optional: Fetch by MTI within a time range
    @Query("SELECT m FROM MtiHistory m WHERE m.mti = :mti AND m.createdAt BETWEEN :start AND :end ORDER BY m.createdAt DESC")
    List<MtiHistory> findAllByMtiAndCreatedAtBetween(String mti, LocalDateTime start, LocalDateTime end);

    List<MtiHistory> findAllByOrderByCreatedAtDesc(Pageable pageable);
}
