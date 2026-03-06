package com.bnt.bcp.controller;

import com.bnt.bcp.constant.RippsRestConstant;
import com.bnt.bcp.dto.DeviceBaseDto;
import com.bnt.bcp.dto.ResponseEntityData;
import com.bnt.bcp.dto.TerminalDto;
import com.bnt.bcp.dto.TerminalToggleDto;
import com.bnt.bcp.service.TerminalService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/terminals")
public class TerminalController {

    private final TerminalService terminalService;

    public TerminalController(TerminalService terminalService) {
        this.terminalService = terminalService;
    }

    @PostMapping
    public ResponseEntity<ResponseEntityData> createTerminal(@RequestBody DeviceBaseDto deviceBaseDto) {
        log.info("Received request to create terminal");

        Integer id = terminalService.createTerminal(deviceBaseDto);

        log.info("Successfully created terminal with id: {}", id);
        return ResponseEntity.ok(new ResponseEntityData(RippsRestConstant.SUCCESS, "Terminal created successfully", id));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ResponseEntityData> getTerminalById(@PathVariable Integer id) {
        log.info("Received request to fetch terminal with id: {}", id);

        DeviceBaseDto deviceBaseDto = terminalService.getTerminalById(id);

        log.info("Successfully fetched terminal with id: {}", id);
        return ResponseEntity.ok(new ResponseEntityData(RippsRestConstant.SUCCESS, "Terminal fetched successfully", deviceBaseDto));
    }

    @GetMapping
    public ResponseEntity<ResponseEntityData> getAllTerminals() {
        log.info("Received request to fetch all terminals");

        List<DeviceBaseDto> deviceBaseDtos = terminalService.getAllTerminals();

        log.info("Successfully fetched {} terminals", deviceBaseDtos.size());
        return ResponseEntity.ok(new ResponseEntityData(RippsRestConstant.SUCCESS, "All terminals fetched successfully", deviceBaseDtos));
    }

    @PutMapping
    public ResponseEntity<ResponseEntityData> updateTerminal(@RequestBody DeviceBaseDto deviceBaseDto) {
        log.info("Received request to update terminal with id: {}", deviceBaseDto.getTerminalDto().getId());

        Integer updatedId = terminalService.updateTerminal(deviceBaseDto);

        log.info("Successfully updated terminal with id: {}", updatedId);
        return ResponseEntity.ok(new ResponseEntityData(RippsRestConstant.SUCCESS, "Terminal updated successfully", updatedId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ResponseEntityData> updaterTerminalToggle(@PathVariable Integer id, @RequestBody TerminalToggleDto terminalToggleDto){
        log.info("Received request to update terminal with id: {}", id);

        Integer updatedId = terminalService.updateTerminalToggle(id, terminalToggleDto);

        log.info("Successfully updated terminal with id: {}", updatedId);
        return ResponseEntity.ok(new ResponseEntityData(RippsRestConstant.SUCCESS, "Terminal updated successfully", updatedId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ResponseEntityData> deleteTerminal(@PathVariable Integer id) {
        log.info("Received request to delete terminal with id: {}", id);

        terminalService.deleteTerminal(id);

        log.info("Successfully deleted terminal with id: {}", id);
        return ResponseEntity.ok(new ResponseEntityData(RippsRestConstant.SUCCESS, "Terminal deleted successfully", id));
    }
}