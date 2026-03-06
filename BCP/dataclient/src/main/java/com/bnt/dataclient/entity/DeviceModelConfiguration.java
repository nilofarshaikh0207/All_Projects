package com.bnt.dataclient.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;

@Entity
@Table(name = "device_model_configuration")
@Setter
@Getter
@ToString
@NoArgsConstructor
@AllArgsConstructor
public class DeviceModelConfiguration extends BaseEntity {

    private static final long serialVersionUID = 1L;

    @Column(name = "device_model_id")
    private Integer deviceModelId;

    @Column(name = "version")
    private Integer version;

    @Column(name = "configuration_data")
    private String configurationData;

    @Column(name = "emv_data")
    private String emvData;

    @Column(name = "active")
    private Character active;
}
