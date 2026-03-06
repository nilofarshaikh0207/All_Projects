package com.bnt.dataclient.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.bnt.dataclient.entity.HsmInstitute;

@Repository
public interface HsmInstituteRepository extends JpaRepository<HsmInstitute, Integer> {
}
