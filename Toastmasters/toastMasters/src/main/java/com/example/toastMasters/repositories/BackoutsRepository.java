package com.example.toastMasters.repositories;

import com.example.toastMasters.entity.Backouts;
import com.example.toastMasters.entity.Meeting;
import com.example.toastMasters.entity.Member;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;


public interface BackoutsRepository extends JpaRepository<Backouts, Integer> {
    void deleteByMemberAndMeeting(Member member, Meeting meeting);
    List<Backouts> findAllByMember_MemberId(int memberId);
    List<Backouts> findAllByMeeting_MeetingId(String meetingId);

}
