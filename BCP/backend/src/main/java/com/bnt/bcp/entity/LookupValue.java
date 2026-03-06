package com.bnt.bcp.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Setter
@Getter
@ToString
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "lookup_value")
public class LookupValue extends BaseEntity {

    private static final long serialVersionUID = 1L;

    @Column(name = "value")
    private String value;

    @Column(name = "description")
    private String description;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "lookup_type")
    private LookupType lookupType;

    @Column(name = "modifiable")
    private Character modifiable;

    @Column(name = "active")
    private Character active;

}
