package com.bnt.dataclient.atm.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.bnt.dataclient.atm.entity.Address;

import java.math.BigInteger;

@Repository
public interface AddressRepository extends JpaRepository<Address, BigInteger> {
    @Query(value = "SELECT max(id) FROM Address")
    public BigInteger max();
}
