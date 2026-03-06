package com.bnt.dataclient.mapper;

import com.bnt.dataclient.atm.dto.TerminalModelAtmDto;
import com.bnt.dataclient.entity.TerminalModel;
import com.bnt.dataclient.entity.TerminalSiting;
import com.bnt.dataclient.entity.TerminalTypeEntity;
import com.bnt.dataclient.entity.TerminalVendor;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

@Mapper(
        componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.IGNORE
)
public interface TerminalModelMapper {

    @Mapping(target = "type", source = "type")
    @Mapping(target = "vendor", source = "vendor")
    @Mapping(target = "siting", source = "siting")
    TerminalModel toEntity(TerminalModelAtmDto dto);

    default TerminalTypeEntity map(Integer id) {
        if (id == null) return null;
        TerminalTypeEntity entity = new TerminalTypeEntity();
        entity.setId(id);
        return entity;
    }

    default TerminalVendor mapVendor(Integer id) {
        if (id == null) return null;
        TerminalVendor vendor = new TerminalVendor();
        vendor.setId(id);
        return vendor;
    }

    default TerminalSiting mapSiting(Integer id) {
        if (id == null) return null;
        TerminalSiting siting = new TerminalSiting();
        siting.setId(id);
        return siting;
    }
}


