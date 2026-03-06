package com.example.toastMasters.services;

import com.example.toastMasters.dto.AwardsRequestDTO;
import com.example.toastMasters.dto.AwardsResponseDTO;
import com.example.toastMasters.entity.Awards;
import com.example.toastMasters.entity.Member;
import com.example.toastMasters.entity.Meeting;
import com.example.toastMasters.exceptions.EmptyListException;
import com.example.toastMasters.exceptions.EmptyObjectException;
import com.example.toastMasters.mapper.AwardsMapper;
import com.example.toastMasters.repositories.AwardsRepository;
import com.example.toastMasters.repositories.MeetingRepository;
import com.example.toastMasters.repositories.MemberRepository;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class AwardsServiceImpl implements AwardsService {

    private final AwardsRepository awardsRepository;
    private final AwardsMapper awardsMapper;
    private final MemberRepository memberRepository;
    private final MeetingRepository meetingRepository;

    public AwardsServiceImpl(AwardsRepository awardsRepository,
                             AwardsMapper awardsMapper,
                             MemberRepository memberRepository,
                             MeetingRepository meetingRepository) {
        this.awardsRepository = awardsRepository;
        this.awardsMapper = awardsMapper;
        this.memberRepository = memberRepository;
        this.meetingRepository = meetingRepository;
    }


    @Override
    public AwardsResponseDTO addAwards(AwardsRequestDTO dto) {
        if (dto == null) {
            throw new EmptyObjectException("Awards request cannot be null");
        }

        Awards award = awardsMapper.toEntity(dto);

        // Validate and set member
        Optional<Member> member = memberRepository.findById(dto.getMemberId());
        if (member.isEmpty()) {
            throw new EmptyObjectException("Member not found");
        }
        award.setMember(member.get());

        // Validate and set meeting
        Optional<Meeting> meeting = meetingRepository.findById(dto.getMeetingId());
        if (meeting.isEmpty()) {
            throw new EmptyObjectException("Meeting not found");
        }
        award.setMeeting(meeting.get());

        Awards saved = awardsRepository.save(award);
        return awardsMapper.toResponseDTO(saved);
    }

    @Override
    public List<AwardsResponseDTO> getAllAwards() {
        List<Awards> awards = awardsRepository.findAll();
        if (awards.isEmpty()) {
            throw new EmptyListException("No awards found");
        }
        return awards.stream().map(awardsMapper::toResponseDTO).collect(Collectors.toList());
    }

    @Override
    public List<AwardsResponseDTO> getAllAwardsByMeeting(String meetingId) {
        List<Awards> awards = awardsRepository.findByMeeting_MeetingId(meetingId);
        if (awards.isEmpty()) {
            throw new EmptyListException("No awards found for this meeting");
        }
        return awards.stream().map(awardsMapper::toResponseDTO).collect(Collectors.toList());
    }

    @Override
    public List<AwardsResponseDTO> getAllAwardsByMember(int memberId) {
        List<Awards> awards = awardsRepository.findByMember_MemberId(memberId);
        if (awards.isEmpty()) {
            throw new EmptyListException("No awards found for this user");
        }
        return awards.stream().map(awardsMapper::toResponseDTO).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public AwardsResponseDTO updateAwardsByMemberAndMeeting(AwardsRequestDTO dto, int memberId, String meetingId) {
        // Fetch award using repository
        Awards existingAward = awardsRepository.findByMember_MemberIdAndMeeting_MeetingId(memberId, meetingId);

        // If not found, throw clear exception
        if (existingAward == null) {
            throw new EmptyObjectException(
                    "Award not found for memberId=" + memberId + " and meetingId=" + meetingId
            );
        }

        // Update only fields provided in request
        if (dto.getAwardName() != null && !dto.getAwardName().trim().isEmpty()) {
            existingAward.setAwardName(dto.getAwardName().trim());
        }

        // Save and map back to DTO
        Awards updatedAward = awardsRepository.save(existingAward);
        return awardsMapper.toResponseDTO(updatedAward);
    }


    @Override
    @Transactional
    public AwardsResponseDTO deleteAwardsByMemberAndMeeting(int memberId, String meetingId) {
        Awards existingAward = awardsRepository.findByMember_MemberIdAndMeeting_MeetingId(memberId, meetingId);
        if (existingAward == null) {
            throw new EmptyObjectException("Award not found");
        }

        awardsRepository.delete(existingAward);
        return awardsMapper.toResponseDTO(existingAward);
    }
}
