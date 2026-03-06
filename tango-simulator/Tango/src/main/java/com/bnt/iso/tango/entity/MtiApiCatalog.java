package com.bnt.iso.tango.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "mti_api_catalog")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MtiApiCatalog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "api_name", nullable = false)
    private String apiName;

    @Column(name = "request_mti", nullable = false, length = 4)
    private String requestMti;

    @Column(name = "request_json", columnDefinition = "TEXT")
    private String requestJson;

    @Column(name = "response_mti", nullable = false, length = 4)
    private String responseMti;

    @Column(name = "response_json", columnDefinition = "TEXT")
    private String responseJson;

}
