package com.bnt.bcp.databasesync.mapper;

import com.bnt.bcp.util.TypeConverter;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

import com.bnt.bcp.dto.TagDto;
import com.bnt.bcp.entity.Tag;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE, uses = TypeConverter.class)
public interface TagSyncMapper {

    TagSyncMapper INSTANCE = Mappers.getMapper(TagSyncMapper.class);

    TagDto toDto(Tag tag);
}


