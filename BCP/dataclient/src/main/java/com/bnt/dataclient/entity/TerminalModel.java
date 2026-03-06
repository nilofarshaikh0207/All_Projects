package com.bnt.dataclient.entity;

import jakarta.persistence.*;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@ToString
@Entity
@Table(name = "terminal_model")
public class TerminalModel extends BaseEntity {

    private static final long serialVersionUID = -2581930668916646527L;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "type")
    private TerminalTypeEntity type;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "vendor")
    private TerminalVendor vendor;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "siting")
    private TerminalSiting siting;

    @Column(name = "modelname", nullable = false)
    private String modelName;

    @Column(name = "status")
    private Integer status;

    @Column(name = "deleted", nullable = true)
    private Integer deleted;
}
