package com.bnt.bcp.entity;

import jakarta.persistence.*;
import lombok.*;

import java.io.Serializable;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@ToString
@Table(name = "atm_option")
public class AtmOptionEntity implements Serializable {

    private static final long serialVersionUID = -8644991395629414178L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Integer id;

    @Column(name = "dccflag", nullable = true)
    private Boolean dccFlag;

    @Column(name = "currency", nullable = true)
    private String currency;

    @Column(name = "masterkeyexpirytimeunit", nullable = true)
    private String masterKeyExpiryTimeUnit;

    @Column(name = "pinkeyexpirytimeunit", nullable = true)
    private String pinKeyExpiryTimeUnit;

    @Column(name = "masterkeyexpiryvalue", nullable = true)
    private int masterKeyExpiryValue;

    @Column(name = "pinkeyexpiryperiod", nullable = true)
    private int pinKeyExpiryPeriod;

    @Column(name = "merchantid", nullable = true)
    private int  merchantId;
}

