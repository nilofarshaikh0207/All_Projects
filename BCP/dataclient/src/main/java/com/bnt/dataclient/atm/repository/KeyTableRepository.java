package com.bnt.dataclient.atm.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.bnt.dataclient.atm.entity.KeyTable;

import java.math.BigInteger;

public interface KeyTableRepository extends JpaRepository<KeyTable,Integer> {
    @Query(value = "SELECT max(ky.id) FROM KeyTable ky")
    public BigInteger max();
}
