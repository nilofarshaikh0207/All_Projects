package com.bnt.bcp.mapper;

import com.bnt.bcp.databasesync.dto.DeviceModelDto;
import com.bnt.bcp.dto.DeviceDto;
import com.bnt.bcp.dto.GenericWrapper;
import com.bnt.bcp.entity.Device;
import com.bnt.bcp.entity.DeviceModel;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Named;

@Mapper(componentModel = "spring")
public interface DeviceMapper {

    @Mapping(source = "location", target = "location", qualifiedByName = "intToWrapper")
    @Mapping(source = "merchant", target = "merchant", qualifiedByName = "intToWrapper")
    @Mapping(source = "type", target = "type", qualifiedByName = "intToWrapper")
    @Mapping(source = "deviceModelId", target = "deviceModelId")
    DeviceDto toDto(Device device);

    @Mapping(source = "location.id", target = "location")
    @Mapping(source = "merchant.id", target = "merchant")
    @Mapping(source = "type.id", target = "type")
    @Mapping(source = "deviceModelId", target = "deviceModelId")
    Device toEntity(DeviceDto dto);

    DeviceModelDto toDto(DeviceModel entity);

    DeviceModel toEntity(DeviceModelDto dto);

    @Named("intToWrapper")
    default GenericWrapper intToWrapper(Integer id) {
        if (id == null) return null;
        GenericWrapper wrapper = new GenericWrapper();
        wrapper.setId(id);
        return wrapper;
    }
}

