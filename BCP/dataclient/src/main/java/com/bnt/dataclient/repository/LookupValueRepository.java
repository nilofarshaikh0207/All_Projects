package com.bnt.dataclient.repository;

import com.bnt.dataclient.entity.LookupValue;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface LookupValueRepository extends JpaRepository<LookupValue, Integer> {
}
