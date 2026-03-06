package com.bnt.dataclient.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.bnt.dataclient.entity.Merchant;

public interface MerchantRepository extends JpaRepository<Merchant, Integer> {
}
