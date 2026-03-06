package com.bnt.dataclient.atm.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;

import java.io.Serializable;
import java.math.BigInteger;

@Entity
@Table(name = "location")
@Setter
@Getter
@ToString
@AllArgsConstructor
@NoArgsConstructor
public class LocationAtm extends BnBaseEntity implements Serializable {

    private static final long serialVersionUID = 1L;

    @Column(name = "location_code", nullable = true, length = 50)
    private String locationCode;

    @Column(name = "location_name", nullable = false, length = 50)
    private String locationname;

    private BigInteger userchange;

    @Column(nullable = false)
    private BigInteger institutionid;

    @Column(name = "regionid")
    private BigInteger regionId;

    @Column(name = "parentlocationid")
    private BigInteger parLocationId;

    @Column(name = "addressid")
    private BigInteger address;

    @Column(nullable = true, length = 200)
    private String description;

    private boolean sublocation;
}
