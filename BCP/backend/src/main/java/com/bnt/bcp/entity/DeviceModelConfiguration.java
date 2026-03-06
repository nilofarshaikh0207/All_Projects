package com.bnt.bcp.entity;
import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Setter
@Getter
@ToString
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "device_model_configuration")
public class DeviceModelConfiguration extends BaseEntity {

    private static final long serialVersionUID = 1L;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "device_model_id")
    @JsonBackReference
    private DeviceModel deviceModel;

    @Column(name = "version")
    private Integer version;

    @Column(name = "configuration_data")
    private String configurationData;

    @Lob
    @Column(name = "emv_data")
    private String emvData;

    @Column(name = "active")
    private Character active;

}
