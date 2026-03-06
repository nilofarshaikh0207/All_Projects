package com.bnt.dataclient.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;
import org.hibernate.annotations.Formula;
import org.hibernate.envers.Audited;

@Entity
@Table(name = "device_type")
@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
@ToString
public class DeviceType extends BaseEntity{

    private static final long serialVersionUID = 1L;

    @Column(name = "code")
    private String code;

    @Column(name = "deleted")
    private Character deleted;

    @Column(name = "locked")
    private Character locked;
}
