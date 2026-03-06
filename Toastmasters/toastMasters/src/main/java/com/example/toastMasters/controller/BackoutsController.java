package com.example.toastMasters.controller;

import com.example.toastMasters.entity.Backouts;
import com.example.toastMasters.exceptions.ResponseMessage;
import com.example.toastMasters.services.BackoutService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/backout")
public class BackoutsController {

    private final BackoutService backoutService;

    @GetMapping("/getAllBackouts")
    public ResponseEntity<ResponseMessage<List<Backouts>>> getAllBackouts(){
        return backoutService.getAllBackouts();
    }

    @GetMapping("/getBackoutsByMember/{memberId}")
    public ResponseEntity<ResponseMessage<List<Backouts>>> getBackoutsByMember(@PathVariable int memberId){
        return backoutService.getBackoutsByMember(memberId);
    }

    @GetMapping("/getBackoutsByMeeting/{meetingId}")
    public ResponseEntity<ResponseMessage<List<Backouts>>> getBackoutsByMeeting(@PathVariable String meetingId){
        return backoutService.getBackoutsByMeeting(meetingId);
    }
}
