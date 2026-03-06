package com.bnt.bcp.service;

import java.util.List;

import com.bnt.bcp.dto.CountryStateDto;

public interface CountryStateService {

    Integer createCountryState(CountryStateDto countryStateDto);

    List<CountryStateDto> getAllCountryStates();

    List<CountryStateDto> getAllCountryStatesIdAndName();

    Integer updateCountryState(Integer id, CountryStateDto countryStateDto);

    void deleteCountryState(Integer id);
}

