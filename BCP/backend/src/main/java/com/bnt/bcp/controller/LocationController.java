package com.bnt.bcp.controller;

import com.bnt.bcp.constant.RippsRestConstant;
import com.bnt.bcp.dto.LocationDto;
import com.bnt.bcp.dto.ResponseEntityData;
import com.bnt.bcp.service.LocationService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/locations")
public class LocationController {

    private final LocationService locationService;

    public LocationController(LocationService locationService) {
        this.locationService = locationService;
    }

    @PostMapping
    public ResponseEntity<ResponseEntityData> createLocation(@RequestBody LocationDto locationDto) {
        log.info("Received request to create location");

        Integer id = locationService.createLocation(locationDto);

        log.info("Successfully created location with id: {}", id);
        return ResponseEntity.ok(new ResponseEntityData(RippsRestConstant.SUCCESS, "Location created successfully", id));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ResponseEntityData> getLocationById(@PathVariable Integer id) {
        log.info("Received request to fetch location with id: {}", id);

        LocationDto location = locationService.getLocationById(id);

        log.info("Successfully fetched location with id: {}", id);
        return ResponseEntity.ok(new ResponseEntityData(RippsRestConstant.SUCCESS, "Location fetched successfully", location));
    }

    @GetMapping
    public ResponseEntity<ResponseEntityData> getAllLocations() {
        log.info("Received request to fetch all locations");

        List<LocationDto> locations = locationService.getAllLocations();

        log.info("Successfully fetched {} locations", locations.size());
        return ResponseEntity.ok(new ResponseEntityData(RippsRestConstant.SUCCESS, "Locations fetched successfully", locations));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ResponseEntityData> updateLocation(@PathVariable Integer id, @RequestBody LocationDto locationDto) {
        log.info("Received request to update location with id: {}", id);

        Integer updatedLocation = locationService.updateLocation(id, locationDto);

        log.info("Successfully updated location with id: {}", id);
        return ResponseEntity.ok(new ResponseEntityData(RippsRestConstant.SUCCESS, "Location updated successfully", updatedLocation));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ResponseEntityData> deleteLocation(@PathVariable Integer id) {
        log.info("Received request to delete location with id: {}", id);

        locationService.deleteLocation(id);

        log.info("Successfully deleted location with id: {}", id);
        return ResponseEntity.ok(new ResponseEntityData(RippsRestConstant.SUCCESS, "Location deleted successfully", null));
    }

}