package com.bnt.dataclient.entity;

import jakarta.persistence.*;
import lombok.*;

import java.sql.Timestamp;

@Entity
@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
@ToString
@Table(name = "merchant")
public class Merchant extends BaseEntity {

    private static final long serialVersionUID = -6441043639437893962L;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "merchant_institution_id")
    private MerchantInstitution merchantInstitution;

    @Column(name = "code")
    private String code;

    @Column(name = "additional_attributes")
    private String additionalAttribute;

    @Column(name = "pos_safty_flag")
    private Character posSafetyFlag;

    @Column(name = "reversal_timeout")
    private String reversalTimeout;

    @Column(name = "name")
    private String name;

    @Column(name = "description")
    private String description;

    @Column(name = "activate_on")
    private Timestamp activateOn;

    @Column(name = "expiry_on")
    private Timestamp expiryOn;

    @Column(name = "locked")
    private Character locked;

    @Column(name = "deleted")
    private Character deleted;

    @OneToOne(cascade = CascadeType.ALL, mappedBy = "merchant")
    @JoinColumn(name = "id", insertable = true, updatable = true)
    private MerchantDetail merchantDetail;

    @OneToOne(cascade = CascadeType.ALL, mappedBy = "merchant")
    @JoinColumn(name = "id", insertable = true, updatable = true)
    private MerchantProfile merchantProfile;

}
