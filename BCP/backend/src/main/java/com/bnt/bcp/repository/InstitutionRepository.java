package com.bnt.bcp.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.bnt.bcp.entity.Institution;

@Repository
public interface InstitutionRepository extends JpaRepository<Institution, Integer> {

}
