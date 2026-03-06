package com.bnt.bcp.controller;

import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.bnt.bcp.constant.RippsRestConstant;
import com.bnt.bcp.dto.DeviceTypeDto;
import com.bnt.bcp.dto.ResponseEntityData;
import com.bnt.bcp.service.DeviceTypeService;

import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/device-type")
public class DeviceTypeController {

    private final DeviceTypeService deviceTypeService;

    public DeviceTypeController(DeviceTypeService deviceTypeService) {
        this.deviceTypeService = deviceTypeService;
    }

    @PostMapping
    public ResponseEntity<ResponseEntityData> createDeviceType(@RequestBody DeviceTypeDto deviceTypeDto) {
        log.info("Received request to create Device Type");

        Integer id = deviceTypeService.createDeviceType(deviceTypeDto);

        log.info("Successfully created Device Type with id: {}", id);
        return ResponseEntity.ok(
                new ResponseEntityData(RippsRestConstant.SUCCESS, "Device Type created successfully", id)
        );
    }

    @GetMapping
    public ResponseEntity<ResponseEntityData> getAllDeviceTypes() {
        log.info("Received request to fetch Device Types");

        List<DeviceTypeDto> deviceTypes = deviceTypeService.getAllDeviceTypes();

        log.info("Successfully fetched {} Device Types", deviceTypes.size());
        return ResponseEntity.ok(
                new ResponseEntityData(RippsRestConstant.SUCCESS, "Device Types fetched successfully", deviceTypes)
        );
    }

    @GetMapping("/filter")
    public ResponseEntity<ResponseEntityData> getAllDeviceTypesIdAndCode() {
        log.info("Received request to fetch Device Types with id and code");

        Map<Integer, String> map = deviceTypeService.getAllDeviceTypesIdAndCode();

        log.info("Successfully fetched {} Device Types with id and code", map.size());
        return ResponseEntity.ok(
                new ResponseEntityData(RippsRestConstant.SUCCESS, "Device Types fetched successfully with id and code", map)
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<ResponseEntityData> getDeviceTypeById(@PathVariable Integer id) {
        log.info("Received request to fetch Device Type with id: {}", id);

        DeviceTypeDto deviceType = deviceTypeService.getDeviceTypeById(id);

        log.info("Successfully fetched Device Type with id: {}", id);
        return ResponseEntity.ok(
                new ResponseEntityData(RippsRestConstant.SUCCESS, "Device Type fetched successfully", deviceType)
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<ResponseEntityData> updateDeviceType(@PathVariable Integer id, @RequestBody DeviceTypeDto deviceTypeDto) {
        log.info("Received request to update Device Type with id: {}", id);

        Integer updatedId = deviceTypeService.updateDeviceType(id, deviceTypeDto);

        log.info("Successfully updated Device Type with id: {}", updatedId);
        return ResponseEntity.ok(
                new ResponseEntityData(RippsRestConstant.SUCCESS, "Device Type updated successfully", updatedId)
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ResponseEntityData> deleteDeviceType(@PathVariable Integer id) {
        log.info("Received request to delete Device Type with id: {}", id);

        deviceTypeService.deleteDeviceType(id);

        log.info("Successfully deleted Device Type with id: {}", id);
        return ResponseEntity.ok(
                new ResponseEntityData(RippsRestConstant.SUCCESS, "Device Type deleted successfully", null)
        );
    }
}
