package com.example.toastMasters.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.time.LocalDate;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class GuestResponseDTO {
    private int memberId;
    private String memberName;
    private String email;
    private String contact;
    private String gender;
    private LocalDate dob;
    private String role;
    //private boolean deleted = false;
}

