package com.example.toastMasters.repositories;

import com.example.toastMasters.entity.AvailableMember;
import com.example.toastMasters.entity.Meeting;
import com.example.toastMasters.entity.Member;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;


@Repository
public interface AvailableMemberRepository extends JpaRepository<AvailableMember, Long> {
    AvailableMember findByMemberAndMeeting(Member user, Meeting meeting);

    List<AvailableMember> findAllBymember(Member memberId);

    @Query(value = """
    SELECT t.month, t.member_id, t.total_points 
    FROM (
        SELECT DATE_FORMAT(m.date, '%Y-%m') AS month,
               am.member_id,
               COUNT(*) AS total_points,
               RANK() OVER (
                   PARTITION BY DATE_FORMAT(m.date, '%Y-%m')
                   ORDER BY COUNT(*) DESC
               ) AS rnk
        FROM available_member am
        JOIN meeting m ON am.meeting_id = m.meeting_id
        WHERE am.availability_status = 'AVAILABLE'
        GROUP BY month, am.member_id
    ) t 
    WHERE t.rnk = 1
""", nativeQuery = true)
    List<Object[]> findGemOfTheMonth();


    List<AvailableMember> findAllByMeeting_MeetingId(String meetingId);

    List<AvailableMember> findByMeeting_DateBetween(LocalDate startDate, LocalDate endDate);
}
