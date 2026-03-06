package com.bnt.dataclient.repository;

import com.bnt.dataclient.entity.TerminalData;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TerminalDataRepository extends JpaRepository<TerminalData, Integer> {
}
