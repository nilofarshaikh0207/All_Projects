package com.bnt.dataclient.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;

@Entity
@Table(name = "device_model")
@Setter
@Getter
@ToString
@NoArgsConstructor
@AllArgsConstructor
public class DeviceModel extends BaseEntity {

    private static final long serialVersionUID = 1L;

    @Column(name = "device_type")
    private Integer deviceTypeId;

    @Column(name = "model_name")
    private String modelName;
}
