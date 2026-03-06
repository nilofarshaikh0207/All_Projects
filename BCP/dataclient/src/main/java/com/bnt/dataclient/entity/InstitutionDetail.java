package com.bnt.dataclient.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "institution_detail")
@Setter
@Getter
@ToString
@NoArgsConstructor
@AllArgsConstructor
public class InstitutionDetail extends BaseEntity {

    private static final long serialVersionUID = 1L;

    @Column(name = "address_1")
    private String address1;

    @Column(name = "address_2", nullable = true)
    private String address2;

    @Column(name = "city")
    private String city;

    @Column(name = "state")
    private Integer state;

    @Column(name = "postal_code", nullable = true)
    private String postalCode;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "country")
    private Country country;

    @Column(name = "phone")
    private String phone;

    @Column(name = "fax", nullable = true)
    private String fax;

    @Column(name = "website", nullable = true)
    private String webSite;

    @Column(name = "official_email")
    private String officialEmail;

    @OneToOne
    @PrimaryKeyJoinColumn
    private Institution institution;
}