package com.bnt.dataclient.atm.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.bnt.dataclient.atm.entity.CurrencyAtm;

public interface CurrencyAtmRepository extends JpaRepository<CurrencyAtm,Integer> {
}
