package com.bnt.bcp.controller;

import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.bnt.bcp.constant.RippsRestConstant;
import com.bnt.bcp.dto.RegionDto;
import com.bnt.bcp.dto.ResponseEntityData;
import com.bnt.bcp.service.RegionService;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/regions")
public class RegionController {

    private final RegionService regionService;

    public RegionController(RegionService regionService) {
        this.regionService = regionService;
    }

    @PostMapping
    public ResponseEntity<ResponseEntityData> createRegion(@RequestBody RegionDto regionDto) {
        log.info("Received request to create region: {}", regionDto);

        Integer regionId = regionService.createRegion(regionDto);

        log.info("Successfully created region with id: {}", regionId);
        return ResponseEntity.ok(
                new ResponseEntityData(RippsRestConstant.SUCCESS, "Region created successfully", regionId)
        );
    }

    @GetMapping
    public ResponseEntity<ResponseEntityData> getAllRegions() {
        log.info("Received request to fetch all regions");

        List<RegionDto> regions = regionService.getAllRegions();

        log.info("Successfully fetched {} regions", regions.size());
        return ResponseEntity.ok(
                new ResponseEntityData(RippsRestConstant.SUCCESS, "Regions fetched successfully", regions)
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ResponseEntityData> deleteRegion(@PathVariable Integer id) {
        log.info("Received request to delete region with id: {}", id);

        regionService.deleteRegion(id);

        log.info("Region deleted successfully with id: {}", id);
        return ResponseEntity.ok(
                new ResponseEntityData(RippsRestConstant.SUCCESS, "Region deleted successfully", null)
        );
    }
}
