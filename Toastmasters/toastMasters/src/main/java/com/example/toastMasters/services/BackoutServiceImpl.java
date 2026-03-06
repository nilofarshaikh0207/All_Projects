package com.example.toastMasters.services;

import com.example.toastMasters.entity.Backouts;
import com.example.toastMasters.exceptions.ResponseMessage;
import com.example.toastMasters.repositories.BackoutsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.util.List;

@RequiredArgsConstructor
@Service
public class BackoutServiceImpl implements BackoutService{

    private final BackoutsRepository backoutRepository;

    @Override
    public ResponseEntity<ResponseMessage<List<Backouts>>> getAllBackouts() {
        List<Backouts> backouts = backoutRepository.findAll();
        ResponseMessage<List<Backouts>> responseMessage =
                new ResponseMessage<>("Found all backouts", HttpStatus.OK.value(), backouts);
        return ResponseEntity.status(HttpStatus.OK).body(responseMessage);
    }

    @Override
    public ResponseEntity<ResponseMessage<List<Backouts>>> getBackoutsByMember(int memberId) {
        List<Backouts> backouts = backoutRepository.findAllByMember_MemberId(memberId);
        ResponseMessage<List<Backouts>> responseMessage =
                new ResponseMessage<>("Found all backouts by userId", HttpStatus.OK.value(), backouts);
        return ResponseEntity.status(HttpStatus.OK).body(responseMessage);
    }

    @Override
    public ResponseEntity<ResponseMessage<List<Backouts>>> getBackoutsByMeeting(String meetingId) {
        List<Backouts> backouts = backoutRepository.findAllByMeeting_MeetingId(meetingId);
        ResponseMessage<List<Backouts>> responseMessage =
                new ResponseMessage<>("Found all backouts by meetingId", HttpStatus.OK.value(), backouts);
        return ResponseEntity.status(HttpStatus.OK).body(responseMessage);
    }

}
