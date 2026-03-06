package com.bnt.dataclient.dto;

import java.sql.Timestamp;

import com.fasterxml.jackson.annotation.JsonIgnore;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class BaseDto {

    private Integer id;

    @JsonIgnore
    private Integer createdBy;

    @JsonIgnore
    private Integer updatedBy;

    @JsonIgnore
    private Timestamp createdOn;

    @JsonIgnore
    private Timestamp updatedOn;

}
