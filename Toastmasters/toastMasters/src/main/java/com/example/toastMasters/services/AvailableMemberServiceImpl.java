package com.example.toastMasters.services;

import com.example.toastMasters.AvailabilityEnum.AvailabilityStatus;
import com.example.toastMasters.dto.AvailableMemberRequestDTO;
import com.example.toastMasters.dto.AvailableMemberResponseDTO;
import com.example.toastMasters.entity.*;
import com.example.toastMasters.mapper.AvailableMemberMapper;
import com.example.toastMasters.repositories.*;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AvailableMemberServiceImpl implements AvailableMemberService {

    private final AvailableMemberRepository availableMemberRepository;
    private final MeetingRepository meetingRepository;
    private final MemberRepository memberRepository;
    private final RolesRepository rolesRepository;
    private final AvailableMemberMapper availableMemberMapper;
    private final BackoutsRepository backoutRepository;
    private final AssignedRoleRepository assignedRoleRepository;
    private final SpeakerEvaluatorMappingRepository speakerEvaluatorMappingRepository;

    @Override
    public AvailableMemberResponseDTO addAvailabilityOfGuest(int memberId, String meetingId) {
        Meeting meeting = meetingRepository.findById(meetingId)
                .orElseThrow(() -> new RuntimeException("Meeting not found with ID: " + meetingId));

        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new RuntimeException("Member not found with ID: " + memberId));

        AvailableMember availableMember = new AvailableMember();
        availableMember.setMeeting(meeting);
        availableMember.setMember(member);
        availableMember.setAvailabilityStatus(AvailabilityStatus.AVAILABLE);
        availableMember.setPreferredRoles(new ArrayList<>());

        availableMember = availableMemberRepository.save(availableMember);

        return availableMemberMapper.toResponseDTO(availableMember);
    }

    @Override
    public AvailableMemberResponseDTO addAvailableMember(AvailableMemberRequestDTO requestDTO) {
        Meeting meeting = meetingRepository.findById(requestDTO.getMeetingId())
                .orElseThrow(() -> new RuntimeException("Meeting not found with ID: " + requestDTO.getMeetingId()));

        Member member = memberRepository.findById(requestDTO.getMemberId())
                .orElseThrow(() -> new RuntimeException("Member not found with ID: " + requestDTO.getMemberId()));

        AvailableMember availableMember = availableMemberMapper
                .toEntity(requestDTO, meeting, member, rolesRepository);

        // Save ordered preferred roles
        availableMember.setPreferredRoles(
                availableMemberMapper.mapRoleIdsToEntities(requestDTO.getPreferredRoleIds(), rolesRepository)
        );

        availableMember = availableMemberRepository.save(availableMember);

        return availableMemberMapper.toResponseDTO(availableMember);
    }

    @Override
    public List<AvailableMemberResponseDTO> getAllAvailableMembers() {
        List<AvailableMember> availableMembers = availableMemberRepository.findAll();
        List<AvailableMemberResponseDTO> dtoList = new ArrayList<>();

        for (AvailableMember am : availableMembers) {
            dtoList.add(availableMemberMapper.toResponseDTO(am));
        }
        return dtoList;
    }

    @Override
    @Transactional
    public AvailableMemberResponseDTO updateAvailableMember(Long id, AvailableMemberRequestDTO requestDTO) {
        AvailableMember availableMember = availableMemberRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("AvailableMember not found with ID: " + id));

        Meeting meeting = meetingRepository.findById(requestDTO.getMeetingId())
                .orElseThrow(() -> new RuntimeException("Meeting not found with ID: " + requestDTO.getMeetingId()));

        Member member = memberRepository.findById(requestDTO.getMemberId())
                .orElseThrow(() -> new RuntimeException("Member not found with ID: " + requestDTO.getMemberId()));

        // keep old status before updating
        AvailabilityStatus oldStatus = availableMember.getAvailabilityStatus();

        // update new values
        availableMember.setMeeting(meeting);
        availableMember.setMember(member);
        availableMember.setAvailabilityStatus(requestDTO.getAvailabilityStatus());

        availableMember.setPreferredRoles(
                availableMemberMapper.mapRoleIdsToEntities(requestDTO.getPreferredRoleIds(), rolesRepository)
        );

        countBackouts(requestDTO.getAvailabilityStatus(), availableMember, oldStatus);

        availableMember = availableMemberRepository.save(availableMember);

        return availableMemberMapper.toResponseDTO(availableMember);
    }


    @Override
    @Transactional
    public void deleteAvailableMember(Long id) {
        AvailableMember availableMember = availableMemberRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("AvailableMember not found with ID: " + id));

        availableMemberRepository.delete(availableMember);
    }

    @Transactional
    protected void countBackouts(AvailabilityStatus newAvailability,
                                 AvailableMember availableMember,
                                 AvailabilityStatus oldStatus) {

        LocalDate meetingDate = availableMember.getMeeting().getDate();
        LocalDate today = LocalDate.now();
        long diffDays = ChronoUnit.DAYS.between(today, meetingDate);

        if (diffDays <= 7 && diffDays >= 0) {
            Member member = availableMember.getMember();
            Meeting meeting = availableMember.getMeeting();

            if (oldStatus == AvailabilityStatus.AVAILABLE && newAvailability != AvailabilityStatus.AVAILABLE) {
                // Member is becoming unavailable - add to backouts and remove roles
                Backouts backout = new Backouts();
                backout.setMember(member);
                backout.setMeeting(meeting);
                backoutRepository.save(backout);

                // Remove assigned roles
                List<AssignedRole> assignedRoles = assignedRoleRepository.findByMeetingAndMember(meeting, member);
                if (assignedRoles != null && !assignedRoles.isEmpty()) {
                    assignedRoleRepository.deleteAll(assignedRoles);
                }

                speakerEvaluatorMappingRepository.deleteByMeetingAndSpeaker(meeting, member);
                speakerEvaluatorMappingRepository.deleteByMeetingAndEvaluator(meeting, member);

            } else if (oldStatus != AvailabilityStatus.AVAILABLE && newAvailability == AvailabilityStatus.AVAILABLE) {
                backoutRepository.deleteByMemberAndMeeting(member, meeting);
            }
        }
    }

}
