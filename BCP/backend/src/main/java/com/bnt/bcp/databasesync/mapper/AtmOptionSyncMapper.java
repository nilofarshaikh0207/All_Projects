package com.bnt.bcp.databasesync.mapper;

import org.mapstruct.Mapper;

import com.bnt.bcp.dto.AtmOptionDto;
import com.bnt.bcp.entity.AtmOptionEntity;

@Mapper(componentModel = "spring")
public interface AtmOptionSyncMapper {
    AtmOptionDto toDto(AtmOptionEntity atmOption);
}
