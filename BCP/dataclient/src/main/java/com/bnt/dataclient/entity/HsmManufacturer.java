package com.bnt.dataclient.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;

@Entity
@Table(name = "bcp_manufacturer")
@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
@ToString
public class HsmManufacturer extends BaseEntity{
    private static final long serialVersionUID = 1L;

    @Column(name = "manufacturer_id")
    private String manufacturerId;

    @Column(name = "manufacturer_name")
    private String name;

    @Column(name = "address")
    private String address;

    @Column(name = "country")
    private String country;

    @Column(name = "zip_code")
    private String zipcode;

    @Column(name = "status")
    private Integer status;
}
