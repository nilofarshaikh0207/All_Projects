package com.bnt.dataclient.atm.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.bnt.dataclient.atm.entity.TerminalAtm;

public interface TerminalAtmRepository extends JpaRepository<TerminalAtm,Integer> {
    TerminalAtm findByTermid(String terminalId);
}
