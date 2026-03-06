package com.bnt.bcp.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;


@Entity
@Table(name = "terminaltag")
@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
@ToString
public class TerminalTag extends BaseEntity {

    @Column(name = "tagname")
    private String tagName;

    @Column(name = "tagvalue")
    private String tagValue;

    @Column(name = "terminalid")
    private Integer terminalId;

    @Column(name = "tagid")
    private Integer tagId;

    @Column(name = "deleted")
    private Integer deleted;
}

