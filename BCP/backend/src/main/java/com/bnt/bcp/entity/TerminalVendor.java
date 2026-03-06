package com.bnt.bcp.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;

@Entity
@Table(name="terminal_vendor")
@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
@ToString
public class TerminalVendor extends BaseEntity {
    private static final long serialVersionUID = 459115534833109363L;

    @Column(name="name", nullable = false)
    private String name;

    @Column(name="status")
    private Integer status;

    @Column(name = "deleted", nullable = true)
    private Integer deleted;
}