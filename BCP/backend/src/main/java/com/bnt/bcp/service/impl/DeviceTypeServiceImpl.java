package com.bnt.bcp.service.impl;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import com.bnt.bcp.constant.RippsRestConstant;
import com.bnt.bcp.dto.DeviceTypeDto;
import com.bnt.bcp.entity.DeviceType;
import com.bnt.bcp.exception.RippsAdminRestException;
import com.bnt.bcp.mapper.DeviceTypeMapper;
import com.bnt.bcp.repository.DeviceTypeRepository;
import com.bnt.bcp.service.DeviceTypeService;

import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
public class DeviceTypeServiceImpl implements DeviceTypeService {

    private final DeviceTypeRepository deviceTypeRepository;

    public DeviceTypeServiceImpl(DeviceTypeRepository deviceTypeRepository) {
        this.deviceTypeRepository = deviceTypeRepository;
    }

    @Override
    public Integer createDeviceType(DeviceTypeDto deviceTypeDto) {
        log.info("Creating Device Type with details: {}", deviceTypeDto);

        if (deviceTypeRepository.existsByCode(deviceTypeDto.getCode())) {
            log.error("Device Type code already exists: {}", deviceTypeDto.getCode());
            throw new RippsAdminRestException(RippsRestConstant.ERROR, "Device Type code already exists", null);
        }

        DeviceType deviceType = DeviceTypeMapper.INSTANCE.toEntity(deviceTypeDto);
        deviceType.setDeleted('0');
        DeviceType created = deviceTypeRepository.save(deviceType);

        log.info("Successfully created Device Type with id: {}", created.getId());
        return created.getId();
    }

    @Override
    public List<DeviceTypeDto> getAllDeviceTypes() {
        log.info("Fetching all Device Types");

        List<DeviceType> list = deviceTypeRepository.findAll().stream()
                .filter(dev -> dev.getDeleted() != '1')
                .toList();

        List<DeviceTypeDto> dtoList = DeviceTypeMapper.INSTANCE.toDtoList(list);

        log.info("Successfully fetched {} Device Types", dtoList.size());
        return dtoList;
    }

    @Override
    public DeviceTypeDto getDeviceTypeById(Integer id) {
        log.info("Fetching Device Type with id: {}", id);

        DeviceType deviceType = deviceTypeRepository.findById(id).orElseThrow(() ->
                new RippsAdminRestException(RippsRestConstant.ERROR, "Device Type not found with id: " + id, null));

        DeviceTypeDto dto = DeviceTypeMapper.INSTANCE.toDto(deviceType);

        log.info("Successfully fetched Device Type with id: {}", id);
        return dto;
    }

    @Override
    public Map<Integer, String> getAllDeviceTypesIdAndCode() {
        log.info("Fetching Device Types with id and code");

        List<DeviceType> list = deviceTypeRepository.findAllActive();
        Map<Integer, String> map = list.stream()
                .collect(Collectors.toMap(DeviceType::getId, DeviceType::getCode));

        log.info("Fetched {} Device Types with id and code", map.size());
        return map;
    }

    @Override
    public Integer updateDeviceType(Integer id, DeviceTypeDto deviceTypeDto) {
        log.info("Updating Device Type with id: {}", id);

        DeviceType deviceType = deviceTypeRepository.findById(id).orElseThrow(() ->
                new RippsAdminRestException(RippsRestConstant.ERROR, "Device Type not found with id: " + id, null));

        deviceType.setCode(deviceTypeDto.getCode());
        if (deviceTypeDto.getDeleted() != null) {
            deviceType.setDeleted(deviceTypeDto.getDeleted());
        }
        deviceType.setLocked(deviceTypeDto.getLocked());

        DeviceType updated = deviceTypeRepository.save(deviceType);
        log.info("Successfully updated Device Type with id: {}", updated.getId());
        return updated.getId();
    }

    @Override
    public void deleteDeviceType(Integer id) {
        log.info("Soft deleting Device Type with id: {}", id);

        if (!deviceTypeRepository.existsById(id)) {
            log.warn("Device Type not found with id: {}", id);
            throw new RippsAdminRestException(RippsRestConstant.ERROR, "Device Type not found with id: " + id, null);
        }

        deviceTypeRepository.softDeleteById(id);
        log.info("Successfully soft deleted Device Type with id: {}", id);
    }
}
