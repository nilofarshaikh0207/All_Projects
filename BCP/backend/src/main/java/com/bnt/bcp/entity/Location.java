package com.bnt.bcp.entity;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

import java.sql.Timestamp;

import lombok.*;
import org.hibernate.annotations.Formula;


@Entity
@Table(name = "location")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@ToString
public class Location extends BaseEntity {
    
    private static final long serialVersionUID = 1L;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "merchant_id", nullable = true)
    private Merchant merchant;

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

    @OneToOne(cascade = CascadeType.ALL, mappedBy = "location", orphanRemoval = true, fetch = FetchType.EAGER)
    @JoinColumn(name = "id", insertable = true, updatable = true)
    private LocationDetail locationDetail;

     @Column(name = "store_id")
     private String storeId;

    @Column(name = "pos_safty_flag")
    private Character posSafetyFlag;

    @Column(name = "reversal_timeout")
    private String reversalTimeout;

    @Column(name = "additional_attributes")
    private String additionalAttribute;

    @Column(name = "latitude", nullable = true)
    private Double latitude;

    @Column(name = "longitude", nullable = true)
    private Double longitude;

}
