package com.bnt.dataclient.atm.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.bnt.dataclient.atm.entity.Options;

import java.math.BigInteger;

public interface OptionsRepository extends JpaRepository<Options,Integer> {
    @Query("SELECT MAX(o.id) FROM Options o")
    BigInteger max();
}
