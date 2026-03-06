package com.bnt.dataclient.atm.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigInteger;
import java.sql.Timestamp;

@Entity
@Table(name = "terminalpatch")
@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
@ToString
public class TerminalPatch {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private BigInteger id;

    @Column(name = "terminalid", length = 20)
    private String terminalAtm;

    @Column(name = "patchstatus")
    private Boolean patchStatus;

    @Column(name = "retry")
    private Boolean retry;

    @Column(name = "userchange")
    private BigInteger userchange;

    @Column(name = "createdby")
    protected BigInteger createdby;

    @Column(name = "createdon")
    protected Timestamp createdon;

    @Column(name = "timestampchange")
    protected Timestamp timestampchange;

    @Column(name = "email")
    private String email;
}
