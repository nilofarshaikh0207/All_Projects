package com.bnt.dataclient.atm.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;

import java.math.BigInteger;

@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
@ToString
@Entity
@Table(name = "terminalmodel")
public class Terminalmodel extends BnBaseEntity {

    @Column(nullable = false, length = 55)
    private String modelname;

    @Column(nullable = true)
    private BigInteger sitingid;

    @Column(nullable = true)
    private BigInteger userchange;

    private Boolean status;

    @Column(nullable = true)
    private BigInteger vendorid;

    @Column(nullable = true)
    private BigInteger typeid;
}
