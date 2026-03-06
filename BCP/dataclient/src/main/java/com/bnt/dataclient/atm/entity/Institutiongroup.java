package com.bnt.dataclient.atm.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;

import java.io.Serializable;
import java.math.BigInteger;

@Entity
@Table(name="institutiongroup")
@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
@ToString
public class Institutiongroup extends BnBaseEntity implements Serializable {

    private static final long serialVersionUID = 1L;

    @Column(nullable=false, length=50)
    private String name;

    @Column(nullable=true, length=50)
    private String code;

    @Column(nullable=true, length=50)
    private String description;

    @Column(name="addressid", nullable=true, length=50)
    private BigInteger address;

    @Column(nullable=true)
    private BigInteger userchange;
}
