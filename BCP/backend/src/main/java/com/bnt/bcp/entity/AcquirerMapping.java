package com.bnt.bcp.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;
import org.hibernate.envers.Audited;

@Entity
@Audited
@Setter
@Getter
@ToString
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "acquirer_mapping")
public class AcquirerMapping extends BaseEntity {

    private static final long serialVersionUID = 1L;

    @Column(name = "location_id")
    private Integer location;

    @Column(name = "merchant_id")
    private Integer merchant;

    @Column(name = "device_id")
    private Integer device;

    @Column(name = "acquirer_id")
    private Integer acquirerIdConfig;

    @Column(name = "payment_method")
    private Integer paymentMethod;

    @Column(name = "deleted")
    private Character deleted;

    @Column(name = "active")
    private Character active;

}
