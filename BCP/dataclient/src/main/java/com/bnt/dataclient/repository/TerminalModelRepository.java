package com.bnt.dataclient.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.bnt.dataclient.entity.TerminalModel;
import org.springframework.stereotype.Repository;

@Repository
public interface TerminalModelRepository extends JpaRepository<TerminalModel,Integer> {
}
