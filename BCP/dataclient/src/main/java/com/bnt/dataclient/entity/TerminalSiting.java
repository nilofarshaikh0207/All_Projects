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
@Table(name = "terminal_siting")
public class TerminalSiting extends BaseEntity {

    private static final long serialVersionUID = -4738868579132982866L;

    @Column(name = "name")
    private String name;

    @Column(name = "status", nullable = true)
    private Integer status;

    @Column(name = "deleted", nullable = true)
    private Integer deleted;

}
