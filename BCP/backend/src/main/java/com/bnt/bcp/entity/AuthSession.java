package com.bnt.bcp.entity;

import jakarta.persistence.*;
import lombok.*;

import java.sql.Timestamp;

@Entity
@Setter
@Getter
@ToString
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "auth_session")
public class AuthSession extends BaseEntity {

    private static final long serialVersionUID = 1L;

//    @Id
//    @GeneratedValue(strategy = GenerationType.IDENTITY)
//    @Column(name = "id")
//    private Integer id;

    @Column(name = "expiry_time")
    private Timestamp expireTime;

    @Column(name = "start_time")
    private Timestamp startTime;

    @Column(name = "token")
    private String token;

    @Column(name = "invalidated")
    private String invalidated;

}
