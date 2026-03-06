package com.example.toastMasters.repositories;

import com.example.toastMasters.entity.AssignedRole;
import com.example.toastMasters.entity.Member;
import com.example.toastMasters.entity.Meeting;
import com.example.toastMasters.entity.Roles;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AssignedRoleRepository extends JpaRepository<AssignedRole, Long> {
    @Query("SELECT ar FROM AssignedRole ar " +
            "WHERE ar.member = :member " +
            "ORDER BY ar.meeting.date DESC")
    List<AssignedRole> findRecentRolesByMember(Member member);

    List<AssignedRole> findByMeeting(Meeting meeting);

    List<AssignedRole> findByMeetingAndRole(Meeting meeting, Roles role);

    Optional<AssignedRole> findByMeetingAndRoleAndInstanceNumber(Meeting meeting, Roles role, Integer instanceNumber);

    List<AssignedRole> findByMeetingAndMemberAndRole(Meeting meeting, Member member, Roles role);

    List<AssignedRole> findByMeetingAndMember(Meeting meeting, Member member);

    @Modifying
    @Query("DELETE FROM AssignedRole ar WHERE ar.meeting = :meeting AND ar.member = :member")
    void deleteByMeetingAndMember(@Param("meeting") Meeting meeting, @Param("member") Member member);
}