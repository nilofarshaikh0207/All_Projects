package com.bnt.dataclient.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;

@Entity
@Table(name = "acquirer_mapping")
@Setter
@Getter
@ToString
@NoArgsConstructor
@AllArgsConstructor
public class AcquirerMapping extends BaseEntity {

    private static final long serialVersionUID = 1L;

    @Column(name = "location_id", nullable = true)
    private Integer locationId;

    @Column(name = "merchant_id", nullable = true)
    private Integer merchantId;

    @Column(name = "device_id", nullable = true)
    private Integer deviceId;

    @Column(name = "acquirer_id", nullable = true)
    private Integer acquirerIdConfigId;

    @Column(name = "payment_method", nullable = true)
    private Integer paymentMethodId;

    @Column(name = "deleted")
    private Character deleted;

    @Column(name = "active")
    private Character active;
}
