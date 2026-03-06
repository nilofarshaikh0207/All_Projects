package com.example.toastMasters.mapper;

import com.example.toastMasters.dto.AwardsRequestDTO;
import com.example.toastMasters.dto.AwardsResponseDTO;
import com.example.toastMasters.entity.Awards;
import com.example.toastMasters.entity.Meeting;
import com.example.toastMasters.entity.Member;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

@Mapper(componentModel = "spring")
public interface AwardsMapper {

    //AwardsMapper INSTANCE = Mappers.getMapper(AwardsMapper.class);
    @Mapping(target = "member", source = "memberId")
    @Mapping(target = "meeting", source = "meetingId")
    Awards toEntity(AwardsRequestDTO dto);

    @Mapping(target = "memberId", source = "member.memberId")
    @Mapping(target = "meetingId", source = "meeting.meetingId")
    AwardsResponseDTO toResponseDTO(Awards awards);

    default Member map(int memberId) {
        Member member = new Member();
        member.setMemberId(memberId);
        return member;
    }

    default Meeting mapMeeting(String meetingId) {
        Meeting meeting = new Meeting();
        meeting.setMeetingId(meetingId);
        return meeting;
    }
}
