package com.bnt.dataclient.entity;

import jakarta.persistence.*;

import lombok.*;

@MappedSuperclass
@Setter
@Getter
@ToString
@NoArgsConstructor
@AllArgsConstructor
public class BaseEntity extends AuditEntity {

    @Id
    @Column(name = "id")
    private Integer id;

}
