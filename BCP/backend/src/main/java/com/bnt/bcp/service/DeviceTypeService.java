package com.bnt.bcp.service;

import java.util.List;
import java.util.Map;

import com.bnt.bcp.dto.DeviceTypeDto;

public interface DeviceTypeService {

    Integer createDeviceType(DeviceTypeDto deviceTypeDto);

    List<DeviceTypeDto> getAllDeviceTypes();

    DeviceTypeDto getDeviceTypeById(Integer id);

    Map<Integer, String> getAllDeviceTypesIdAndCode();

    Integer updateDeviceType(Integer id, DeviceTypeDto deviceTypeDto);

    void deleteDeviceType(Integer id);
}
