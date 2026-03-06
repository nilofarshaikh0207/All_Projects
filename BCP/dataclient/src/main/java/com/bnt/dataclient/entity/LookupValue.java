package com.bnt.dataclient.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;

@Entity
@Table(name = "lookup_value")
@Setter
@Getter
@ToString
@NoArgsConstructor
@AllArgsConstructor
public class LookupValue extends BaseEntity {

    private static final long serialVersionUID = 1L;

    @Column(name = "value")
    private String value;

    @Column(name = "description", nullable = true)
    private String description;

    @Column(name = "lookup_type")
    private Integer lookupType;

    @Column(name = "modifiable")
    private Character modifiable;

    @Column(name = "active")
    private Character active;
}
