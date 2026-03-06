package com.bnt.iso.tango.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "mti_history")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MtiHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String mti; // e.g. 0200, 0210, etc.

    @Column(columnDefinition = "TEXT")
    private String requestJson; // Store full ISO request as JSON

    @Column(columnDefinition = "TEXT")
    private String responseJson; // Store full ISO response as JSON

    @Column(nullable = false)
    private String status; // success or reject

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt; // timestamp when record is saved

    @Transient
    private String mtiApi;

    public MtiHistory(Long id, String mti, String requestJson, String responseJson, String status, LocalDateTime createdAt) {
        this.id = id;
        this.mti = mti;
        this.requestJson = requestJson;
        this.responseJson = responseJson;
        this.status = status;
        this.createdAt = createdAt;
    }
}
