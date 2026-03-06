package com.bnt.dataclient.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Size;
import lombok.*;

@Entity
@Table(name = "location_detail")
@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
@ToString
public class LocationDetail extends AuditEntity {
    @Id
    private Integer id;

    @Column(name = "address_1")
    private String address1;

    @Column(name = "address_2")
    private String address2;

    @Column(name = "city")
    private String city;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "state")
    private CountryState countryState;

    @Column(name = "postal_code")
    private String zip;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "country")
    private Country country;

    @Column(name = "phone")
    @Size(max = 20)
    private String phone;

    @Column(name = "fax")
    private String fax;

    @Column(name = "website")
    private String website;

    @Column(name = "official_email")
    private String email;

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "id")
    private Location location;
}
