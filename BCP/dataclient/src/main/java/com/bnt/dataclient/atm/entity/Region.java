package com.bnt.dataclient.atm.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;

import java.math.BigInteger;

@Entity
@Table(name= "region")
@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
@ToString
public class Region extends BnBaseEntity {

    @Column(name= "name")
    private String name;

    @Column(name="user_change", nullable = true)
    private BigInteger userchange;
}
