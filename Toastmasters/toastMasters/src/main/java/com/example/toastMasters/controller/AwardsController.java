package com.example.toastMasters.controller;

import com.example.toastMasters.dto.AwardsRequestDTO;
import com.example.toastMasters.dto.AwardsResponseDTO;
import com.example.toastMasters.services.AwardsService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/awards")
public class AwardsController {

    private final AwardsService awardsService;

    public AwardsController(AwardsService awardsService) {
        this.awardsService = awardsService;
    }

    @PostMapping("/addMeetingWinner")
    public AwardsResponseDTO addMeetingWinner(
            @RequestBody AwardsRequestDTO meetingWinnerRequestDTO){
        return awardsService.addAwards(meetingWinnerRequestDTO);
    }

    @GetMapping("/getAllMeetingWinner")
    public List<AwardsResponseDTO> getAllMeetingWinner(){
        return awardsService.getAllAwards();
    }

    @GetMapping("/getAllMeetingWinnerByMeeting/{meetingId}")
    public List<AwardsResponseDTO> getAllMeetingWinnerByMeeting(
            @PathVariable String meetingId){
        return awardsService.getAllAwardsByMeeting(meetingId);
    }

    @GetMapping("/getAllMeetingWinnerByMember/{memberId}")
    public List<AwardsResponseDTO> getAllMeetingWinnerByUser(
            @PathVariable int memberId){
        return awardsService.getAllAwardsByMember(memberId);
    }

    @PutMapping("/awards/updateMeetingWinnerByMemberAndMeeting/{memberId}/{meetingId}")
    public ResponseEntity<AwardsResponseDTO> updateAward(
            @PathVariable int memberId,
            @PathVariable String meetingId,
            @RequestBody AwardsRequestDTO dto) {

        AwardsResponseDTO response = awardsService.updateAwardsByMemberAndMeeting(dto, memberId, meetingId);
        return ResponseEntity.ok(response);
    }


    @DeleteMapping("/deleteMeetingWinnerByMemberAndMeeting/{memberId}/{meetingId}")
    public AwardsResponseDTO deleteMeetingWinnerByUserAndMeeting(
            @PathVariable int memberId, @PathVariable String meetingId){
        return awardsService.deleteAwardsByMemberAndMeeting(memberId, meetingId);
    }
}
