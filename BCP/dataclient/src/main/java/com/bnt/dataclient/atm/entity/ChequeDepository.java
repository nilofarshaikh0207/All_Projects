package com.bnt.dataclient.atm.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigInteger;
import java.sql.Timestamp;

@Entity
@Table(name = "chequedepository")
@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
@ToString
public class ChequeDepository {

    @Id
    @Column(name = "id")
    private BigInteger id;

    @Column(name = "bincount")
    private Integer binCount;

    @Column(name = "retainbincount")
    private Integer retainBinCount;

    @Column(nullable = true)
    private Boolean deleted;

    @Column(name = "userchange")
    private BigInteger userChange;

    @Column(name = "createdby")
    protected BigInteger createdBy;

    @Column(name = "createdon")
    protected Timestamp createdOn;

    @Column(name = "timestampchange")
    protected Timestamp timestampchange;

    @OneToOne(mappedBy = "chequeDepository")
    private TerminalAtm terminalAtm;
}
