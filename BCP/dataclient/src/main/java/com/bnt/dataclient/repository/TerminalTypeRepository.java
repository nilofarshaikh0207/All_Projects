package com.bnt.dataclient.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.bnt.dataclient.entity.TerminalTypeEntity;

public interface TerminalTypeRepository extends JpaRepository<TerminalTypeEntity,Integer> {
}
