package com.bnt.dataclient.atm.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.bnt.dataclient.atm.entity.CountryAtm;

public interface CountryAtmRepository extends JpaRepository<CountryAtm,Integer> {
}
