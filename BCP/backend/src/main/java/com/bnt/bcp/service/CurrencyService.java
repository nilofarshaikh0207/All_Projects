package com.bnt.bcp.service;

import java.util.List;
import java.util.Map;

import com.bnt.bcp.dto.CurrencyDto;

public interface CurrencyService {

    Integer createCurrency(CurrencyDto currencyDto);

    List<CurrencyDto> getAllCurrencies();

    Map<Integer, String> getAllCurrenciesIdAndCode();

    Integer updateCurrency(Integer id, CurrencyDto currencyDto);

    void deleteCurrency(Integer id);
}
