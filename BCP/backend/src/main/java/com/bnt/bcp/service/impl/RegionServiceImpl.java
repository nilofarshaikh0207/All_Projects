package com.bnt.bcp.service.impl;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import com.bnt.bcp.constant.RippsRestConstant;
import com.bnt.bcp.dto.RegionDto;
import com.bnt.bcp.entity.Region;
import com.bnt.bcp.exception.RippsAdminRestException;
import com.bnt.bcp.mapper.RegionMapper;
import com.bnt.bcp.repository.RegionRepository;
import com.bnt.bcp.service.RegionService;

import java.util.List;

@Slf4j
@Service
public class RegionServiceImpl implements RegionService {

    private final RegionRepository regionRepository;

    private final RegionMapper regionMapper;

    public RegionServiceImpl(RegionRepository regionRepository, RegionMapper regionMapper) {
        this.regionRepository = regionRepository;
        this.regionMapper = regionMapper;
    }

    @Override
    public Integer createRegion(RegionDto regionDto) {
        log.info("Creating region with name: {}", regionDto.getName());

        if (regionRepository.existsByName(regionDto.getName())) {
            log.error("Region name already exists: {}", regionDto.getName());
            throw new RippsAdminRestException(RippsRestConstant.ERROR,
                    "Region name already exists", null);
        }

        Region region = RegionMapper.INSTANCE.toEntity(regionDto);
        Region createdRegion = regionRepository.save(region);

        log.info("Successfully created region with id: {}", createdRegion.getId());
        return createdRegion.getId();
    }

    @Override
    public List<RegionDto> getAllRegions() {
        log.info("Fetching all regions");

        List<Region> regions = regionRepository.findByDeleted('0');
        List<RegionDto> regionDtos = RegionMapper.INSTANCE.toDtoList(regions);

        log.info("Successfully fetched {} regions", regionDtos.size());
        return regionDtos;
    }

    @Override
    public void deleteRegion(Integer id) {
        log.info("Performing soft delete for region id: {}", id);

        Region region = regionRepository.findById(id)
                .orElseThrow(() -> new RippsAdminRestException(
                        RippsRestConstant.ERROR,
                        "Region not found with id: " + id,
                        null
                ));

        region.setDeleted('1');
        regionRepository.save(region);

        log.info("Successfully soft deleted region id: {}", id);
    }
}
