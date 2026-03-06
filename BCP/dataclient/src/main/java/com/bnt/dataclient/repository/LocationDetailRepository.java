package com.bnt.dataclient.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.bnt.dataclient.entity.LocationDetail;

public interface LocationDetailRepository extends JpaRepository<LocationDetail,Integer> {
}
