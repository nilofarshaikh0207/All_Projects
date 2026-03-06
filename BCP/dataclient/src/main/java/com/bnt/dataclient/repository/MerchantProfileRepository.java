package com.bnt.dataclient.repository;

import com.bnt.dataclient.entity.MerchantProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface MerchantProfileRepository extends JpaRepository<MerchantProfile, Integer> {

}
