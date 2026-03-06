package com.bnt.bcp.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;

@Entity
@Table(name = "terminal_address_detail")
@Setter
@Getter
@ToString
@NoArgsConstructor
@AllArgsConstructor
public class TerminalAddressDetail extends BaseEntity {
    private static final long serialVersionUID = 1L;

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

    @Column(name = "latitude")
    private Double latitude;

    @Column(name = "longitude")
    private Double longitude;

}
