package com.bnt.dataclient.atm.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;

import java.math.BigInteger;

@Entity
@Table(name = "terminaltags")
@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
@ToString
public class TerminalTag extends BnBaseEntity {

    @Column(name = "tagvalue")
    private String tagValue;

    @Column(name = "termid")
    private String terminalId;

    @Column(name = "tagid")
    private Integer tagId;

    @Column(nullable = true)
    private BigInteger userchange;
}
