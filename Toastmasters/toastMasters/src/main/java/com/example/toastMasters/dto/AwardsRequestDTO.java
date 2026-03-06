package com.example.toastMasters.dto;

import com.example.toastMasters.entity.Member;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
public class AwardsRequestDTO {
    private String awardName;
    private int memberId;
    private String meetingId;
}
