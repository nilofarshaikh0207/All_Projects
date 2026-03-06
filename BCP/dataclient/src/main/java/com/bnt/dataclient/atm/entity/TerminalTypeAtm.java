package com.bnt.dataclient.atm.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;

import java.io.Serializable;
import java.math.BigInteger;

@Entity
@Table(name = "terminaltype")
@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
@ToString
public class TerminalTypeAtm extends BnBaseEntity implements Serializable {
    private static final long serialVersionUID = 1L;

    @Column(nullable = true)
    private Boolean status;

    @Column(nullable = false, length = 55)
    private String type;

    @Column(nullable = true)
    private BigInteger userchange;
}
