package com.bnt.iso.tango.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "data_elements")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DataElement {

    @Id
    private Integer number; // 1..128

    @Column(nullable = false, unique = true, length = 8)
    private String code; // e.g., DE2

    @Column(nullable = false, length = 512)
    private String description;
}
