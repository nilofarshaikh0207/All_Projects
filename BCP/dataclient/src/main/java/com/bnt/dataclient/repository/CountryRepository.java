package com.bnt.dataclient.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.bnt.dataclient.entity.Country;

public interface CountryRepository extends JpaRepository<Country, Integer> {

}
