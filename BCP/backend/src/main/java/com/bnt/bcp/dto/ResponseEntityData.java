package com.bnt.bcp.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class ResponseEntityData {

    private String status;

    private String message;
    
    private Object data;

    public ResponseEntityData(String status, String message, Object data) {
        this.status = status;
        this.message = message;
        this.data = data;
    }

}
