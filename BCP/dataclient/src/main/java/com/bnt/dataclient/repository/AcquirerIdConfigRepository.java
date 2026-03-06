package com.bnt.dataclient.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.bnt.dataclient.entity.AcquirerIdConfig;

@Repository
public interface AcquirerIdConfigRepository extends JpaRepository<AcquirerIdConfig, Integer> {

}
