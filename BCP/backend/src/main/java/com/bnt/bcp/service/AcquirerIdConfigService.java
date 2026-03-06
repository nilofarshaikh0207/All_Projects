package com.bnt.bcp.service;

import java.util.List;
import java.util.Map;

import com.bnt.bcp.dto.AcquirerIdConfigDto;

public interface AcquirerIdConfigService {

    Integer createAcquirerIdConfig(AcquirerIdConfigDto dto);

    AcquirerIdConfigDto getAcquirerIdConfig(Integer id);

    List<AcquirerIdConfigDto> getAllAcquirerIdConfigs();

    Map<Integer, String> getAllAcquirerIdConfigsIdAndName();

    Integer updateAcquirerIdConfig(Integer id, AcquirerIdConfigDto dto);

    void deleteAcquirerIdConfig(Integer id);
}

