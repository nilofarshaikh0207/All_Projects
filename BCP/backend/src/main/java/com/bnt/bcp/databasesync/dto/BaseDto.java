package com.bnt.bcp.databasesync.dto;

import java.sql.Timestamp;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class BaseDto {
    private Integer id;
    private Integer createdBy;
    private Integer updatedBy;
    private Timestamp createdOn;
    private Timestamp updatedOn;
}
