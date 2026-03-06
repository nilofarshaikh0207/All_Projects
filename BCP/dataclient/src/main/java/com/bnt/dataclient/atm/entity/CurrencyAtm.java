package com.bnt.dataclient.atm.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;

import java.math.BigInteger;

@Entity
@Table(name = "currency")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@ToString
public class CurrencyAtm extends BnBaseEntity {

    @Column(nullable = false, length = 50)
    private String currencydescr;

    @Column(nullable = true, length = 3)
    private String iso4217num;

    @Column(nullable = true, length = 3)
    private String iso4217alpha;

    @Column(nullable = false)
    private Integer exponent;

    @Column(nullable = true)
    private BigInteger userchange;

    @Column(nullable = true, length = 10)
    private String currencysymbol;
}
