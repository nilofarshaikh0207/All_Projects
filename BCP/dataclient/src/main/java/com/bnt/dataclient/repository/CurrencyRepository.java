package com.bnt.dataclient.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.bnt.dataclient.entity.Currency;

public interface CurrencyRepository extends JpaRepository<Currency, Integer>{

}
