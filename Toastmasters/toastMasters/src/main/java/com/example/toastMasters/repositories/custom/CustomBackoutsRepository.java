package com.example.toastMasters.repositories.custom;

import com.example.toastMasters.entity.Backouts;
import com.example.toastMasters.entity.Meeting;
import com.example.toastMasters.entity.Member;

import java.util.List;

public interface CustomBackoutsRepository {
    List<Backouts> findByMemberAndMeeting(Member member, Meeting meeting);
    int deleteByMemberAndMeeting(Member member, Meeting meeting);
}
