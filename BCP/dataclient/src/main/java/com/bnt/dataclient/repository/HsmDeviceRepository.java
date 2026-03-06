package com.bnt.dataclient.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.bnt.dataclient.entity.HsmDevice;

@Repository
public interface HsmDeviceRepository extends JpaRepository <HsmDevice,Integer> {
}
