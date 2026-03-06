package com.bnt.bcp.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.envers.Audited;
import org.hibernate.envers.NotAudited;

import java.sql.Timestamp;

@Entity
@Audited
@Setter
@Getter
@ToString
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "device")
public class Device extends BaseEntity {

    private static final long serialVersionUID = 1L;

    @Column(name = "location_id")
    private Integer location;

    @Column(name = "merchant_id")
    private Integer merchant;

    @Column(name = "code")
    private String code;

    @Column(name = "device_type")
    @NotAudited
    private Integer type;

    @Column(name = "activate_on")
    private Timestamp activateOn;

    @Column(name = "locked")
    private Character locked;

    @Column(name = "deleted")
    private Character deleted;

    @Column(name = "additional_attributes", columnDefinition = "json")
    private String additionalAttribute;

    @Column(name = "reversal_timeout")
    private String reversalTimeout;

    @Column(name = "ped_serial")
    private String pedSerialNo;

    @OneToOne(mappedBy = "device", cascade = CascadeType.ALL)
    @PrimaryKeyJoinColumn
    @NotAudited
    private Terminal terminal;

    @Column(name = "ped_id")
    private String pedId;

    @Column(name = "pos_safty_flag")
    private Character posSafetyFlag;

    @Column(name = "name")
    private String name;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "device_model_id")
    @NotAudited
    @Transient
    private DeviceModel deviceModelId;

}