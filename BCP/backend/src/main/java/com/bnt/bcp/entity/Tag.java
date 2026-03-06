package com.bnt.bcp.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;

import java.math.BigInteger;

@Entity
@Table(name = "tag")
@Setter
@Getter
@ToString
@NoArgsConstructor
@AllArgsConstructor
public class Tag extends BaseEntity {

    @Column(name = "tagname")
    private String tagName;

    @Column(name = "deleted")
    private Integer deleted;
}
