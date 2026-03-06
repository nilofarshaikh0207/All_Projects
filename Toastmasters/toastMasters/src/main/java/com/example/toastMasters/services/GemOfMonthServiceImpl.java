package com.example.toastMasters.services;

import com.example.toastMasters.AvailabilityEnum.AvailabilityStatus;
import com.example.toastMasters.constants.MeetingConstants;
import com.example.toastMasters.dto.GemOfMonthRequestDTO;
import com.example.toastMasters.dto.GemOfMonthResponseDTO;
import com.example.toastMasters.entity.AvailableMember;
import com.example.toastMasters.entity.GemOfMonth;
import com.example.toastMasters.entity.Member;
import com.example.toastMasters.exceptions.EmptyListException;
import com.example.toastMasters.exceptions.ResponseMessage;
import com.example.toastMasters.mapper.GemOfMonthMapper;
import com.example.toastMasters.repositories.AvailableMemberRepository;
import com.example.toastMasters.repositories.GemOfMonthRepository;
import com.example.toastMasters.repositories.MemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class GemOfMonthServiceImpl implements GemOfMonthService{

    private final AvailableMemberRepository availableMemberRepository;
    private final MemberRepository memberRepository;
    private final GemOfMonthRepository gemOfMonthRepository;
    private final GemOfMonthMapper gemOfMonthMapper;

    @Override
    public ResponseEntity<ResponseMessage<List<GemOfMonthResponseDTO>>> gemsOfTheLastMonth() {
        YearMonth lastMonth = YearMonth.now().minusMonths(1);
        LocalDate startDate = lastMonth.atDay(1);
        LocalDate endDate = lastMonth.atEndOfMonth();

        List<Member> users = memberRepository.findAll()
                .stream()
                .filter(u -> !"VP Education".equalsIgnoreCase(u.getRole()))
                .toList();

        List<AvailableMember> records = availableMemberRepository.findByMeeting_DateBetween(startDate, endDate);

        Map<Integer, Long> availabilityMap = records.stream()
                .filter(r -> r.getAvailabilityStatus() == AvailabilityStatus.AVAILABLE)
                .collect(Collectors.groupingBy(r -> r.getMember().getMemberId(), Collectors.counting()));

        List<GemOfMonthResponseDTO> gems = users.stream()
                .map(user -> {
                    GemOfMonthResponseDTO dto = new GemOfMonthResponseDTO();
                    dto.setMemberId(user.getMemberId());
                    dto.setMemberName(user.getMemberName());
                    dto.setMonth(startDate); // first day of last month
                    dto.setDayCount(availabilityMap.getOrDefault(user.getMemberId(), 0L).intValue());
                    return dto;
                })
                .toList();

        ResponseMessage<List<GemOfMonthResponseDTO>> responseMessage =
                new ResponseMessage<>(MeetingConstants.GEM_OF_THE_MONTH, HttpStatus.OK.value(), gems);

        return ResponseEntity.ok(responseMessage);
    }


    @Override
    public ResponseEntity<ResponseMessage<GemOfMonthResponseDTO>> selectGemOfMonth(GemOfMonthRequestDTO gemOfMonth) {
        gemOfMonthRepository.deleteByMonth(gemOfMonth.getMonth());

        Optional<Member> user = memberRepository.findById(gemOfMonth.getMemberId());
        Member userData = user.get();
        GemOfMonth gem = new GemOfMonth();
        gem.setMonth(gemOfMonth.getMonth());
        gem.setMemberId(userData.getMemberId());
        gem.setMemberName(userData.getMemberName());
        gem.setDayCount(gemOfMonth.getDayCount());
        GemOfMonth gemAdded = gemOfMonthRepository.save(gem);

        ResponseMessage<GemOfMonthResponseDTO> responseMessage =
                new ResponseMessage<GemOfMonthResponseDTO>(MeetingConstants.GEM_OF_THE_MONTH,HttpStatus.OK.value(), gemOfMonthMapper.toDTO(gem));

        return ResponseEntity.status(HttpStatus.OK).body(responseMessage);
    }

    @Override
    public ResponseEntity<ResponseMessage<List<GemOfMonthResponseDTO>>> getAllGemOfMonth() {
        List<GemOfMonth> gemOfMonths = gemOfMonthRepository.findAll();
        if(gemOfMonths.isEmpty())
            throw new EmptyListException(MeetingConstants.EMPTY_LIST);

        ResponseMessage<List<GemOfMonthResponseDTO>> responseMessage =
                new ResponseMessage<List<GemOfMonthResponseDTO>>(MeetingConstants.GEM_OF_THE_MONTH,HttpStatus.OK.value(),
                        gemOfMonths.stream().map(x->gemOfMonthMapper.toDTO(x)).collect(Collectors.toList()));

        return ResponseEntity.status(HttpStatus.OK).body(responseMessage);
    }

    @Override
    public ResponseEntity<ResponseMessage<List<GemOfMonthResponseDTO>>> listAllLastMonthMembersWithCount() {
        YearMonth lastMonth = YearMonth.now().minusMonths(1);

        // Get all non-admin users
        List<Member> users = memberRepository.findAll()
                .stream()
                .filter(u -> !"VP Education".equalsIgnoreCase(u.getRole()))
                .toList();

        //Get availability count per user for last month
        List<Object[]> results = availableMemberRepository.findGemOfTheMonth();

        // Map userId -> dayCount for last month
        Map<Integer, Integer> availabilityMap = results.stream()
                .filter(r -> YearMonth.parse((String) r[0]).equals(lastMonth))
                .collect(Collectors.toMap(
                        r -> ((Number) r[1]).intValue(),
                        r -> ((Number) r[2]).intValue()
                ));

        // Map all users to DTO, set dayCount = 0 if not in availabilityMap
        List<GemOfMonthResponseDTO> gems = users.stream()
                .map(user -> {
                    GemOfMonthResponseDTO dto = new GemOfMonthResponseDTO();
                    dto.setMemberId(user.getMemberId());
                    dto.setMemberName(user.getMemberName());
                    dto.setMonth(lastMonth.atDay(1)); // first day of last month
                    dto.setDayCount(availabilityMap.getOrDefault(user.getMemberId(), 0));
                    return dto;
                })
                .toList();

        ResponseMessage<List<GemOfMonthResponseDTO>> responseMessage =
                new ResponseMessage<List<GemOfMonthResponseDTO>>(MeetingConstants.GEM_OF_THE_MONTH,HttpStatus.OK.value(), gems);

        return ResponseEntity.ok(responseMessage);
    }
}
