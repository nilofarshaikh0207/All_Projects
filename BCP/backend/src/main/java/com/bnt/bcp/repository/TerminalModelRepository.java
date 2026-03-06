package com.bnt.bcp.repository;


import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.bnt.bcp.entity.TerminalModel;

@Repository
public interface TerminalModelRepository extends JpaRepository<TerminalModel, Integer> {
}
