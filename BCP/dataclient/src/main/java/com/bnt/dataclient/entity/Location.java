package com.bnt.dataclient.entity;

import jakarta.persistence.*;
import lombok.*;

import java.sql.Timestamp;

@Entity
@Table(name = "location")
@Setter
@Getter
@ToString
@NoArgsConstructor
@AllArgsConstructor
public class Location extends BaseEntity{

    private static final long serialVersionUID = 1L;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "merchant_id")
    private Merchant merchant;

    @Column(name = "code")
    private String code;

    @Column(name = "name")
    private String name;

    @Column(name = "description")
    private String description;

    @Column(name = "activate_on")
    private Timestamp activatedOn;

    @Column(name = "expiry_on")
    private Timestamp expiryOn;

    @Column(name = "deleted")
    private Character deleted;

    @Column(name = "locked")
    private Character locked;

    @OneToOne(cascade = CascadeType.ALL, mappedBy = "location", fetch = FetchType.EAGER)
    @JoinColumn(name = "id", insertable = true, updatable = true)
    private LocationDetail locationDetail;

    @Column(name = "latitude", nullable = true)
    private Double latitude;

    @Column(name = "longitude", nullable = true)
    private Double longitude;

    @Column(name = "pos_safty_flag")
    private Character posSafetyFlag;

    @Column(name = "reversal_timeout")
    private String reversalTimeout;

    @Column(name = "additional_attributes")
    private String additionalAttribute;

    @Column(name = "store_id")
    private String storeId;
}
