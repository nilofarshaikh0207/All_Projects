package com.bnt.dataclient.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Setter
@Getter
@ToString
public class DataClientResponse {

    private String message;

    private DatabaseSyncUpDto data;

}
