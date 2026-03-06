package com.bnt.dataclient.atm.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.bnt.dataclient.atm.entity.InstitutionAtm;

public interface InstitutionAtmRepository extends JpaRepository<InstitutionAtm,Integer> {
}
