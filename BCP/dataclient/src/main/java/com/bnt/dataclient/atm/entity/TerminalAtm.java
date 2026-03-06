package com.bnt.dataclient.atm.entity;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;

import java.io.Serializable;
import java.math.BigInteger;
import java.sql.Timestamp;

@Entity
@Table(name = "terminals")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@ToString
public class TerminalAtm implements Serializable {
    @Id
    @Column(unique = true, nullable = false, length = 50)
    private String termid;

    private Short autodbpwd;

    @Column(length = 50)
    private String clientversion;

    private Short inservice;

    @Column(length = 50)
    private String ipaddress;

    @Column(length = 50)
    private String termcapabilities;

    private Timestamp lastpolltime;

    private Integer pollintervalseconds;

    private Integer pollintervalmissespermitted;

    @Column(name = "userchange")
    private BigInteger userChange;

    @Column(length = 50)
    private String code;

    @Column(length = 200)
    private String description;

    @Column(name = "optionsid")
    private BigInteger options;

    @Column(nullable = true)
    private Integer utcoffset;

    @Column(nullable = true, length = 50)
    private String oosreason;

    @Column(name = "disp2id", nullable = true)
    private Integer cashdevice2;

    @Column(name = "locationid", nullable = true)
    private Integer location;

    @Column(name = "addressid", nullable = true)
    private BigInteger address;

    @Column(name = "inheritaddressfromlocation")
    private Boolean inheritaddressfromlocation;

    @Column(name = "terminalmodel", nullable = true)
    private Integer terminalmodel;

    @Column(length = 50)
    private String macaddress;

    @Column(length = 50)
    private String eppserialnumber;

    @Column(name = "rkl_flag")
    private Boolean rklFlag;

    @Column(nullable = true)
    private Boolean deleted;

    @Column(name = "createdby", nullable = false, updatable = false)
    protected BigInteger createdBy;

    @CreatedDate
    @Column(name = "createdon", nullable = false, updatable = false)
    protected Timestamp createdOn;

    @LastModifiedDate
    @Column(name = "timestampchange", nullable = true)
    protected Timestamp timestampChange;

    @OneToOne(fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    @JoinColumn(name = "disp1id", referencedColumnName = "id")
    private CashDevice disp1Id;

    @OneToOne(fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    @JoinColumn(name = "cashacceptor1id", referencedColumnName = "id")
    private CashDevice cashAcceptor1Id;

    @OneToOne(fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    @JoinColumn(name = "chequedepositoryid", referencedColumnName = "id")
    private ChequeDepository chequeDepository;

    @Column(name = "branchsortcode")
    private Integer branchSortCode;
}
