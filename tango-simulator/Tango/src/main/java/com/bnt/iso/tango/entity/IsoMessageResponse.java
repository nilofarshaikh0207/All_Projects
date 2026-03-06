package com.bnt.iso.tango.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@AllArgsConstructor
@NoArgsConstructor
@Setter
@Getter
@ToString
public class IsoMessageResponse {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String mti;
    private String dataElements;
    @Transient
    private String description;
    private String fieldValue;
}
