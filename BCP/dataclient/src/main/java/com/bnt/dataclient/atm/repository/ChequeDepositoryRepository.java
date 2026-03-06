package com.bnt.dataclient.atm.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.bnt.dataclient.atm.entity.ChequeDepository;

import java.math.BigInteger;

public interface ChequeDepositoryRepository extends JpaRepository<ChequeDepository,Integer> {
    @Query("SELECT MAX(id) FROM ChequeDepository")
    BigInteger max();
}
