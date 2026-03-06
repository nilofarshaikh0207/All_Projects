package com.bnt.dataclient.atm.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.bnt.dataclient.atm.entity.TerminalTag;

public interface TerminalTagRepository extends JpaRepository<TerminalTag,Integer> {
}
