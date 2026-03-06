package com.bnt.bcp.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "terminal")
@Setter
@Getter
@ToString
@NoArgsConstructor
@AllArgsConstructor
public class Terminal extends BaseEntity {
    private static final long serialVersionUID = 1L;

    @Column(name = "terminalid")
    private String terminalId;

    @Column(name = "macaddress")
    private String macAddress;

    @Column(name = "eppserialnumber")
    private String eppSerialNumber;

    @Column(name = "description")
    private String description;

    @Column(name = "institution_group")
    private Integer institutionGroup;

    @OneToOne(cascade = CascadeType.ALL)
    @JoinColumn(name = "terminal_model", referencedColumnName = "id")
    private TerminalModel terminalModel;

    @OneToOne(cascade = CascadeType.ALL)
    @JoinColumn(name = "address_detail", referencedColumnName = "id")
    private TerminalAddressDetail addressDetail;

    @OneToOne(cascade = CascadeType.ALL)
    @JoinColumn(name = "atm_option", referencedColumnName = "id")
    private TerminalOption atmOption;

    @Column(name = "rkl_flag")
    private Boolean rklFlag;

    @Column(name = "deleted")
    private Character deleted;

    @Column(name = "inheritaddressfromlocation")
    private Boolean inheritAddress;

    @Column(name = "branchsortcode")
    private Integer branchSortCode;

    @OneToOne
    @MapsId
    @JoinColumn(name = "device_id")
    private Device device;
}
