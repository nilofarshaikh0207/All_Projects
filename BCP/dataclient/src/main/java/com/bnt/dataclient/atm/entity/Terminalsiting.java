package com.bnt.dataclient.atm.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;

import java.math.BigInteger;

@Entity
@Table(name="terminalsiting")
@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
@ToString
public class Terminalsiting extends BnBaseEntity {
    @Column(nullable = false)
    private BigInteger id;

    @Column(nullable = false, length = 55)
    private String name;

    private Boolean status;

    @Column(nullable = true)
    private BigInteger userchange;
}
