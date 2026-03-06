package com.example.toastMasters.services;

import com.example.toastMasters.dto.GemOfMonthRequestDTO;
import com.example.toastMasters.dto.GemOfMonthResponseDTO;
import com.example.toastMasters.exceptions.ResponseMessage;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface GemOfMonthService {
    ResponseEntity<ResponseMessage<List<GemOfMonthResponseDTO>>> gemsOfTheLastMonth();

    ResponseEntity<ResponseMessage<GemOfMonthResponseDTO>> selectGemOfMonth(GemOfMonthRequestDTO gemOfMonth);

    ResponseEntity<ResponseMessage<List<GemOfMonthResponseDTO>>> getAllGemOfMonth();

    ResponseEntity<ResponseMessage<List<GemOfMonthResponseDTO>>> listAllLastMonthMembersWithCount();
}
