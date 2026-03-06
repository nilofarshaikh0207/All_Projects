package com.bnt.dataclient.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;

@Entity
@Table(name = "bcp_institution")
@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
@ToString
public class HsmInstitute extends BaseEntity{
    private static final long serialVersionUID = 1L;

    @Column(name = "institution_id")
    private String institutionId;

    @Column(name = "institution_name")
    private String name;

    @Column(name = "institution_address")
    private String address;

    @Column(name = "institution_country")
    private String country;

    @Column(name = "institution_zipcode")
    private String zipcode;

    @Column(name = "manufacturer_id")
    private String manufacturerId;

    @Column(name = "status")
    private Integer status;
}
