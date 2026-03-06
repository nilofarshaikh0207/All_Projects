package com.example.toastMasters.controller;

import com.example.toastMasters.dto.GemOfMonthRequestDTO;
import com.example.toastMasters.dto.GemOfMonthResponseDTO;
import com.example.toastMasters.exceptions.ResponseMessage;
import com.example.toastMasters.services.GemOfMonthService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/gemOfMonth")
public class GemOfMonthController {

    private final GemOfMonthService gemOfMonthService;

    public GemOfMonthController(GemOfMonthService gemOfMonthService) {
        this.gemOfMonthService = gemOfMonthService;
    }

    @GetMapping("/gemsOfTheLastMonth")
    public ResponseEntity<ResponseMessage<List<GemOfMonthResponseDTO>>> gemsOfTheLastMonth(){
        return gemOfMonthService.gemsOfTheLastMonth();
    }

    @PostMapping("/selectGemOfMonth")
    public ResponseEntity<ResponseMessage<GemOfMonthResponseDTO>> selectGemOfMonth(@RequestBody GemOfMonthRequestDTO gemOfMonth){
        return gemOfMonthService.selectGemOfMonth(gemOfMonth);
    }

    @GetMapping("/getAllGemOfMonth")
    public ResponseEntity<ResponseMessage<List<GemOfMonthResponseDTO>>> getAllGemOfMonth(){
        return gemOfMonthService.getAllGemOfMonth();
    }

    @GetMapping("/listAllLastMonthMembersWithCount")
    public ResponseEntity<ResponseMessage<List<GemOfMonthResponseDTO>>> listAllLastMonthMembersWithCount(){
        return gemOfMonthService.listAllLastMonthMembersWithCount();
    }
}
