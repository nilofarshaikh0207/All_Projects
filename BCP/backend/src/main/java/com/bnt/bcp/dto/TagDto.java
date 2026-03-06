package com.bnt.bcp.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class TagDto extends BaseDto {

    private String tagName;

    private Integer deleted;
}
