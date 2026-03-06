package com.bnt.bcp.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;

@Entity
@Setter
@Getter
@ToString
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "location_atm")
public class LocationAtm extends BaseEntity {

    @Column(name = "region")
    private Integer region;

    @Column(name = "location_id")
    private Integer locationId;

    @Column(name = "deleted")
    private Character deleted;

    @Column(name = "locked")
    private Character locked;

    @Column(name = "sublocation")
    private Boolean subLocation;

    @Column(name = "sublocationid")
    private Integer parentLocationId;

}