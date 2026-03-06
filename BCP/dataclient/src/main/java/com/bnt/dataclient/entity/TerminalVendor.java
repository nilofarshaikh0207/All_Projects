package com.bnt.dataclient.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;

@Entity
@Setter
@Getter
@ToString
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "terminal_vendor")
public class TerminalVendor extends BaseEntity {

    private static final long serialVersionUID = 4591155348334109363L;

    @Column(name = "name", nullable = false)
    private String name;

    @Column(name = "status")
    private Integer status;

    @Column(name = "deleted", nullable = true)
    private Integer deleted;
}