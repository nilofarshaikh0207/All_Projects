package com.bnt.dataclient.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;

@Entity
@Table(name="terminal_type")
@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
@ToString
public class TerminalTypeEntity extends BaseEntity {

    @Column(name="type")
    private String type;

    @Column(name="status")
    private Integer status;

    @Column(name = "deleted", nullable = true)
    private Integer deleted;
}
