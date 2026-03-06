package com.bnt.bcp.entity;

import jakarta.persistence.*;
import lombok.*;

import java.sql.Timestamp;

@Setter
@Getter
@ToString
@NoArgsConstructor
@AllArgsConstructor
@MappedSuperclass
public class BaseEntityBin {

    /** The id. */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Integer id;

    /** The created by. */
    @Column(name = "created_by")
    private Integer createdBy;

    /** The updated by. */
    @Column(name = "updated_by")
    private Integer updatedBy;

}