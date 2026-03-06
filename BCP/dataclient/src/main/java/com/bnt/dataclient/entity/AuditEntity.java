package com.bnt.dataclient.entity;

import jakarta.persistence.Column;
import jakarta.persistence.MappedSuperclass;

import lombok.*;
import org.springframework.data.annotation.CreatedBy;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedBy;
import org.springframework.data.annotation.LastModifiedDate;

import java.sql.Timestamp;

@Setter
@Getter
@ToString
@NoArgsConstructor
@AllArgsConstructor
@MappedSuperclass
public class AuditEntity {

    @Column(name = "created_by")
    @CreatedBy
    private Integer createdBy;

    @Column(name = "updated_by")
    @LastModifiedBy
    private Integer updatedBy;

    @Column(name = "created_on")
    @CreatedDate
    private Timestamp createdOn;

    @Column(name = "updated_on")
    @LastModifiedDate
    private Timestamp updatedOn;
}
