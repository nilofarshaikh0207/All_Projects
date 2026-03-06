package com.bnt.bcp.service;

import java.util.List;
import java.util.Map;

import com.bnt.bcp.dto.CountryDto;

public interface CountryService {

    Integer createCountry(CountryDto countryDto);

    List<CountryDto> getAllCountries();

    Map<Integer, String> getAllCountriesIdAndName();

    Integer updateCountry(Integer id, CountryDto countryDto);

    void deleteCountry(Integer id);

}
