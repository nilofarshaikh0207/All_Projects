package com.bnt.bcp.databasesync.dto;

import lombok.*;

@Getter
@Setter
@ToString
@AllArgsConstructor
@NoArgsConstructor
public class DataClientResponse {
    private String message;
    private DatabaseSyncUpDto data;
}
