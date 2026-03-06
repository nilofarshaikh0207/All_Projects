package com.bnt.bcp.databasesync.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.bnt.bcp.databasesync.dto.DataClientResponse;
import com.bnt.bcp.databasesync.dto.DatabaseSyncUpDto;
import com.bnt.bcp.databasesync.dto.FilterDataDto;
import com.bnt.bcp.databasesync.service.DatabaseSyncUpService;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/database-sync-up")
public class DatabaseSyncUpController {

    private final DatabaseSyncUpService databaseSynUpService;

    public DatabaseSyncUpController(@Autowired DatabaseSyncUpService databaseSynUpService) {
        this.databaseSynUpService = databaseSynUpService;
    }

    @GetMapping(value = "/atm")
    public ResponseEntity<DataClientResponse> getDataFromAtm(@RequestParam String period) {
        log.info("Received request to get ATM data for period: {}", period);
        FilterDataDto filterDataDto = null;
        if (!period.isEmpty()) {
            String[] splitString = period.split("-");
            filterDataDto = new FilterDataDto(splitString[0], splitString[1]);
            log.debug("Created FilterDataDto with startDate: {} and endDate: {}", splitString[0], splitString[1]);
        }

        try {
            DatabaseSyncUpDto databaseSyncUpDto = databaseSynUpService.getDataFromAtm(filterDataDto);
            log.info("Successfully retrieved ATM data{}", databaseSyncUpDto);
            return new ResponseEntity<>(new DataClientResponse("", databaseSyncUpDto), HttpStatus.OK);
        } catch (Exception e) {
            log.error("Error occurred while fetching ATM data: {}", e.getMessage(), e);
            return new ResponseEntity<>(new DataClientResponse(e.getMessage(), null), HttpStatus.EXPECTATION_FAILED);
        }
    }

    @GetMapping(value = "/switch")
    public ResponseEntity<DataClientResponse> getDataFromSwitch(@RequestParam String period) {
        log.info("Received request to get Switch data for period: {}", period);
        FilterDataDto filterDataDto = null;
        log.info("Check period is empty: {}", period.isEmpty());
        if (!period.isEmpty()) {
            String[] splitString = period.split("-");
            log.debug("Error.......");
            filterDataDto = new FilterDataDto(splitString[0], splitString[1]);
            log.debug("Created FilterDataDto with startDate: {} and endDate: {}", splitString[0], splitString[1]);
        }

        try {
            DatabaseSyncUpDto databaseSyncUpDto = databaseSynUpService.getDataFromSwitch(filterDataDto);
            log.info("Successfully retrieved Switch data");
            return new ResponseEntity<>(new DataClientResponse("", databaseSyncUpDto), HttpStatus.OK);
        } catch (Exception e) {
            log.error("Error occurred while fetching Switch data: {}", e.getMessage(), e);
            return new ResponseEntity<>(new DataClientResponse(e.getMessage(), null), HttpStatus.EXPECTATION_FAILED);
        }
    }

    @GetMapping(value = "/hsm")
    public ResponseEntity<DataClientResponse> getDataFromHsm(@RequestParam String period) {
        log.info("Received request to get HSM data for period: {}", period);
        FilterDataDto filterDataDto = null;

        if (!period.isEmpty()) {
            String[] splitString = period.split("-");
            filterDataDto = new FilterDataDto(splitString[0], splitString[1]);
            log.debug("Created FilterDataDto with startDate: {} and endDate: {}", splitString[0], splitString[1]);
        }

        try {
            DatabaseSyncUpDto databaseSyncUpDto = databaseSynUpService.getDataFromHSM(filterDataDto);

            log.info("Preparing response with data: {}", databaseSyncUpDto);

            log.info("Successfully retrieved HSM data");
            return new ResponseEntity<>(new DataClientResponse("", databaseSyncUpDto), HttpStatus.OK);
        } catch (Exception e) {
            log.error("Error occurred while fetching HSM data: {}", e.getMessage(), e);
            return new ResponseEntity<>(new DataClientResponse(e.getMessage(), null), HttpStatus.EXPECTATION_FAILED);
        }
    }

}

