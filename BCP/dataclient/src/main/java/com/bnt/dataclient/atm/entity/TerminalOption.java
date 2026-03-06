package com.bnt.dataclient.atm.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name="terminal_option")
@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
@ToString
public class TerminalOption {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Integer id;

    @Column(name = "currency_inherit")
    private Integer currencyInherit;

    @Column(name = "currency")
    private Integer currency;

    @Column(name = "dcc_flag")
    private Integer dccflag;

    @Column(name = "dcc_inherit")
    private Integer dccInherit;
}
