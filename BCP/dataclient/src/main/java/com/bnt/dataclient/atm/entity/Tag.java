package com.bnt.dataclient.atm.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;

import java.math.BigInteger;

@Entity
@Table(name = "tags")
@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
@ToString
public class Tag extends BnBaseEntity {

    @Column(name = "tagname")
    private String tagName;

    @Column(nullable = true)
    private BigInteger userchange;
}
