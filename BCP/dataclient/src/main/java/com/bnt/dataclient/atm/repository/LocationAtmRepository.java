package com.bnt.dataclient.atm.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.bnt.dataclient.atm.entity.LocationAtm;

public interface LocationAtmRepository extends JpaRepository<LocationAtm,Integer> {
}
