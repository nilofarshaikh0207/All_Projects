package com.bnt.bcp.entity;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.*;

import java.util.List;

@Entity
@Setter
@Getter
@ToString
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "device_model")
public class DeviceModel extends BaseEntity {

    private static final long serialVersionUID = 1L;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "device_type")
    private DeviceType deviceType;

    @Column(name = "model_name")
    private String modelName;

    @OneToMany(mappedBy = "deviceModel", cascade = CascadeType.ALL, fetch=FetchType.LAZY)
    @JsonManagedReference
    private List<DeviceModelConfiguration> deviceModelConfiguration;

}
