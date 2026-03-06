package com.bnt.dataclient.entity;

import jakarta.persistence.*;
import lombok.*;

import java.sql.Timestamp;

@Entity
@Table(name = "device")
@Setter
@Getter
@ToString
@NoArgsConstructor
@AllArgsConstructor
public class Device extends BaseEntity {

    private static final long serialVersionUID = 1L;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "location_id")
    private Location location;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "merchant_id")
    private Merchant merchant;

    @Column(name = "code")
    private String code;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "device_type")
    private DeviceType type;

    @Column(name = "activate_on")
    private Timestamp activateOn;

    @Column(name = "locked")
    private Character locked;

    @Column(name = "deleted")
    private Character deleted;

    @Column(name = "pos_safty_flag")
    private Character posSafetyFlag;

    @Column(name = "reversal_timeout")
    private String reversalTimeout;

    @Column(name = "additional_attributes")
    private String additionalAttribute;

    @Column(name = "ped_id")
    private String pedId;

    @Column(name = "device_model_id")
    private Integer deviceModelId;

    @Column(name = "ped_serial")
    private String pedSerialNo;

    @Column(name = "name")
    private String name;
}
