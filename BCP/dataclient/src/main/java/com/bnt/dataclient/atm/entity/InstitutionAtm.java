package com.bnt.dataclient.atm.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;

import java.io.Serializable;
import java.math.BigInteger;

@Entity
@Table(name = "institution")
@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
@ToString
public class InstitutionAtm extends BnBaseEntity implements Serializable {

    private static final long serialVersionUID = 1L;

    @Column(nullable = false, length = 50)
    private String name;

    @Column(nullable = true, length = 50)
    private String code;

    @Column(nullable = true, length = 50)
    private String description;

    @Column(name = "optionsid", nullable = false)
    private BigInteger options;

    @Column(nullable = true)
    private Short inheritaddress;

    @Column(name = "addressid", nullable = true)
    private BigInteger address;

    @Column(nullable = true)
    private BigInteger userchange;

    @Column(name = "group_id", nullable = true)
    private BigInteger groupId;

    @Column(nullable = true, length = 50)
    private String masterkeyexpirytimeunit;

    @Column(nullable = true, length = 50)
    private String pinkeyexpirytimeunit;

    @Column(nullable = true)
    private Integer masterkeyexpiryvalue;

    @Column(nullable = true)
    private Integer pinkeyexpiryperiod;

}
