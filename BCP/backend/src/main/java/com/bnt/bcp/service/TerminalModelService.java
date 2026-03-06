package com.bnt.bcp.service;

import java.util.List;

import com.bnt.bcp.dto.TerminalModelDto;

public interface TerminalModelService {
    TerminalModelDto createTerminalModel(TerminalModelDto terminalModelDto);
    TerminalModelDto getTerminalModelById(Integer id);
    List<TerminalModelDto> getAllTerminalModels();
    TerminalModelDto updateTerminalModel(Integer id, TerminalModelDto terminalModelDto);
    void deleteTerminalModel(Integer id);
}
