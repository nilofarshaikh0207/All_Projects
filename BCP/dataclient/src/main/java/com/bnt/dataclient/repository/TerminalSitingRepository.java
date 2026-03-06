package com.bnt.dataclient.repository;

import com.bnt.dataclient.entity.TerminalSiting;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TerminalSitingRepository extends JpaRepository<TerminalSiting, Integer> {
}
