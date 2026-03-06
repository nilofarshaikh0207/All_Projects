package com.bnt.dataclient.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "terminal_address_detail")
@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
@ToString
public class TerminalAddressDetail extends BaseEntity {

    @Column(name = "address_1")
    private String address1;

    @Column(name = "address_2")
    private String address2;

    @Column(name = "city")
    private String city;

    @Column(name = "postal_code")
    private String postalCode;

    @Column(name = "country")
    private Integer country;

    @Column(name = "phone")
    private String phone;

    @Column(name = "official_email")
    private String email;

    @Column(name = "latitude", nullable = true)
    private Double latitude;

    @Column(name = "longitude", nullable = true)
    private Double longitude;
}
