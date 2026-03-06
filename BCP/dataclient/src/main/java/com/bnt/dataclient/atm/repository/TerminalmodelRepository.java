package com.bnt.dataclient.atm.repository;

import com.bnt.dataclient.atm.entity.Terminalmodel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.math.BigInteger;

@Repository
public interface TerminalmodelRepository extends JpaRepository<Terminalmodel, BigInteger> {
}
