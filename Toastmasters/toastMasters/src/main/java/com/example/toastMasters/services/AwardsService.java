package com.example.toastMasters.services;

import com.example.toastMasters.dto.AwardsRequestDTO;
import com.example.toastMasters.dto.AwardsResponseDTO;
import java.util.List;


public interface AwardsService {

    AwardsResponseDTO addAwards(AwardsRequestDTO awardsRequestDTO);
    List<AwardsResponseDTO> getAllAwards();
    List<AwardsResponseDTO> getAllAwardsByMeeting(String meetingId);
    List<AwardsResponseDTO> getAllAwardsByMember(int memberId);
    AwardsResponseDTO updateAwardsByMemberAndMeeting(AwardsRequestDTO dto, int memberId, String meetingId);
    AwardsResponseDTO deleteAwardsByMemberAndMeeting(int memberId, String meetingId);
}
