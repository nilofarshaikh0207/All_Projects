package com.bnt.dataclient.atm.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigInteger;
import java.sql.Timestamp;

@Entity
@Table(name = "cashdevice")
@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
@ToString
public class CashDevice {

    @Id
    @Column(name = "id")
    private BigInteger id;

    @Column(name = "dispid")
    private String dispId;

    @Column(name = "retract")
    private Integer retract;

    @Column(name = "reject")
    private Integer reject;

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

    @OneToOne(mappedBy = "disp1Id")
    private TerminalAtm terminalAtm;

    @OneToOne(mappedBy = "cashAcceptor1Id")
    private TerminalAtm terminalAtm1;
}
