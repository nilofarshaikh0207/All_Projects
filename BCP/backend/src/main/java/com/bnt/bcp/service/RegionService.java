package com.bnt.bcp.service;

import java.util.List;

import com.bnt.bcp.dto.RegionDto;

public interface RegionService {
    Integer createRegion(RegionDto regionDto);
    List<RegionDto> getAllRegions();
    void deleteRegion(Integer id);
}
