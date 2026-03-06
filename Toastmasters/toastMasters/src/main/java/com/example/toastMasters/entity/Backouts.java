package com.example.toastMasters.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
public class Backouts {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int backoutId;
    @ManyToOne
    @JoinColumn(name="member_id",nullable = false)
    private Member member;
    @ManyToOne
    @JoinColumn(name="meeting_id",nullable = false)
    private Meeting meeting;
}
