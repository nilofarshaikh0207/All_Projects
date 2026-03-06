package com.bnt.dataclient.atm.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.bnt.dataclient.atm.entity.TerminalPatch;

public interface TerminalPatchRepository extends JpaRepository<TerminalPatch,Integer> {
}
