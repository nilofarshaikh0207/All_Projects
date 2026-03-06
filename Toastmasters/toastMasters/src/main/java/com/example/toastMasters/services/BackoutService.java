package com.example.toastMasters.services;

import com.example.toastMasters.entity.Backouts;
import com.example.toastMasters.exceptions.ResponseMessage;
import org.springframework.http.ResponseEntity;
import java.util.List;

public interface BackoutService {
    ResponseEntity<ResponseMessage<List<Backouts>>> getAllBackouts();

    ResponseEntity<ResponseMessage<List<Backouts>>> getBackoutsByMember(int memberId);

    ResponseEntity<ResponseMessage<List<Backouts>>> getBackoutsByMeeting(String meetingId);
}
