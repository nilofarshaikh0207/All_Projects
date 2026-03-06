package com.bnt.dataclient.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.bnt.dataclient.entity.CountryState;

public interface CountryStateRepository extends JpaRepository<CountryState, Integer> {

}
