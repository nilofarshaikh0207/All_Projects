package com.bnt.dataclient.entity;

import jakarta.persistence.*;
import lombok.*;

import java.sql.Timestamp;

@Entity
@Setter
@Getter
@ToString
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "merchant_institution")
public class MerchantInstitution extends BaseEntity {

    private static final long serialVersionUID = 1L;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "institution_id")
    private Institution institution;

    @Column(name = "acquirer_id", nullable = true)
    private Integer acquirer;

    @Column(name = "code")
    private String code;

    @Column(name = "name")
    private String name;

    @Column(name = "description")
    private String description;

    @Column(name = "activate_on")
    private Timestamp activateOn;

    @Column(name = "expiry_on")
    private Timestamp expiryOn;

    @Column(name = "deleted")
    private Character deleted;

    @Column(name = "locked")
    private Character locked;

    @OneToOne(cascade = CascadeType.ALL , mappedBy = "merchantInstitution")
    @JoinColumn(name = "id", insertable = true, updatable = true)
    private MerchantInstitutionDetail merchantInstitutionDetail;
}
