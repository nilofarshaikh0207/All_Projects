package com.bnt.bcp.service;

import java.util.List;

import com.bnt.bcp.dto.TerminalTypeDto;

public interface TerminalTypeService {
    TerminalTypeDto createTerminalType(TerminalTypeDto terminalTypeDto);
    TerminalTypeDto getTerminalTypeById(Integer id);
    List<TerminalTypeDto> getAllTerminalTypes();
    TerminalTypeDto updateTerminalType(Integer id, TerminalTypeDto terminalTypeDto);
    void deleteTerminalType(Integer id);
}
