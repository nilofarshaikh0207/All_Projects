package com.bnt.dataclient.atm.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigInteger;
import java.sql.Timestamp;

@Entity
@Table(name = "keytable")
@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
@ToString
public class KeyTable {

    @Id
    @Column(name = "id")
    private BigInteger id;

    @Column(name = "keycode")
    private String keyCode;

    @Column(name = "termid")
    private String terminalAtm;

    @Column(name = "keyname")
    private String keyname;

    @Column(name = "keyvalue")
    private String keyvalue;

    @Column(name = "atmkcv")
    private String atmkcv;

    @Column(name = "keycheckvalue")
    private String keycheckvalue;

    @Column(name = "oldkeycheckvalue")
    private String oldkeycheckvalue;

    @Column(name = "oldkeyvalue")
    private String oldkeyvalue;

    @Column(name = "keyexpiry")
    protected Timestamp keyexpiry;

    @Column(name = "keyvalidfrom")
    protected Timestamp keyvalidfrom;

    @Column(nullable = true)
    private Boolean deleted;

    @Column(name = "userchange")
    private BigInteger userchange;

    @Column(name = "createdby")
    protected BigInteger createdby;

    @Column(name = "createdon")
    protected Timestamp createdon;

    @Column(name = "timestampchange")
    protected Timestamp timestampchange;

}
