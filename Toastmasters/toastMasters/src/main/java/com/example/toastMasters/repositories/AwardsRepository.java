package com.example.toastMasters.repositories;

import com.example.toastMasters.entity.Awards;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;


@Repository
public interface AwardsRepository extends JpaRepository<Awards, Integer> {

    List<Awards> findByMember_MemberId(int memberId);
    List<Awards> findByMeeting_MeetingId(String meetingId);
    Awards findByMember_MemberIdAndMeeting_MeetingId(int memberId, String meetingId);
    void deleteByMember_MemberIdAndMeeting_MeetingId(int memberId, String meetingId);
}
