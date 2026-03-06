package com.example.toastMasters.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
public class GemOfMonthResponseDTO {
    private int gemId;
    private LocalDate month;
    private int memberId;
    private String memberName;
    private int dayCount;
}
