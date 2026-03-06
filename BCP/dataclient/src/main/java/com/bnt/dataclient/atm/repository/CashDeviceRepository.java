package com.bnt.dataclient.atm.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.bnt.dataclient.atm.entity.CashDevice;

import java.math.BigInteger;

public interface CashDeviceRepository extends JpaRepository<CashDevice,Integer> {
    @Query("SELECT MAX(id) FROM CashDevice")
    BigInteger max();
}
