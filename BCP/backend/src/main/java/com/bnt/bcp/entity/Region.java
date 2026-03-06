package com.bnt.bcp.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;

@Entity
@Table(name= "region")
@Setter
@Getter
@ToString
@NoArgsConstructor
@AllArgsConstructor
public class Region extends BaseEntity {

    @Column(name= "name")
    private String name;

    @Column(name = "deleted")
    private Character deleted;

    @Column(name = "locked")
    private Character locked;
}

