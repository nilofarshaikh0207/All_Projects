package com.bnt.bcp.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Setter
@Getter
@ToString
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "institution_detail")
public class InstitutionDetail extends BaseEntity {

    private static final long serialVersionUID = 1L;

    @Column(name = "address_1")
    private String address1;

    @Column(name = "address_2")
    private String address2;

    @Column(name = "city")
    private String city;

    @Column(name = "state")
    private Integer state;

    @Column(name = "postal_code")
    private String postalCode;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "country")
    private Country Country;

    @Column(name = "phone")
    private String phone;

    @Column(name = "fax")
    private String fax;

    @Column(name = "website")
    private String webSite;

    @Column(name = "official_email")
    private String officialEmail;

    @OneToOne
    @PrimaryKeyJoinColumn
    private Institution institution;

}