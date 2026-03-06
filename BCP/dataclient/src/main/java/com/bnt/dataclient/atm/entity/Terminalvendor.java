package com.bnt.dataclient.atm.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;

import java.math.BigInteger;

@Entity
@Table(name="terminalvendor")
@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
@ToString
public class Terminalvendor extends BnBaseEntity {

    @Column(nullable = false, length = 50)
    private String name;

    @Column(name="status")
    private Boolean status;

    @Column(nullable = false)
    private BigInteger userchange;
}
