package com.bnt.dataclient.repository;

import com.bnt.dataclient.entity.InstitutionDetail;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface InstitutionDetailRepository extends JpaRepository<InstitutionDetail, Integer> {
}
