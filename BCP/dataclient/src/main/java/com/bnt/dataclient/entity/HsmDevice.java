package com.bnt.dataclient.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;

@Entity
@Table(name = "bcp_device")
@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
@ToString
public class HsmDevice extends BaseEntity {
    private static final long serialVersionUID = 1L;

    @Column(name = "store_id")
    private Integer storeId;

    @Column(name = "institution_id")
    private Integer institutionId;

    @Column(name = "device_id")
    private String deviceId;

    @Column(name = "device_type")
    private Integer deviceType;

    @Column(name = "mac_id")
    private String macId;

    @Column(name = "epp_serial_number")
    private String eppSerialNumber;

    @Column(name = "manufacturer")
    private String manufacturer;

    @Column(name = "firmware")
    private String firmware;

    @Column(name = "manufacturer_id", nullable = true)
    private Integer manufacturerId;

    @Column(name = "status")
    private Integer status;

    @Column(name= "rkl_flag")
    private boolean rklFlag;
}
