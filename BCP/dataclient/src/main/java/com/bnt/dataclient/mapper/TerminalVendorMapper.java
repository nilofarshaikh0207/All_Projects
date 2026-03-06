package com.bnt.dataclient.mapper;

import com.bnt.dataclient.dto.TerminalVendorDto;
import com.bnt.dataclient.entity.TerminalVendor;
import com.bnt.dataclient.util.TypeConverter;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

@Mapper(
        componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.IGNORE,
        uses = TypeConverter.class
)
public interface TerminalVendorMapper {

    TerminalVendorMapper INSTANCE = Mappers.getMapper(TerminalVendorMapper.class);

    TerminalVendor toEntity(TerminalVendorDto dto);
}
