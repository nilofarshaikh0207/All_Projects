package com.bnt.bcp.service;

import com.bnt.bcp.dto.DeviceBaseDto;
import com.bnt.bcp.dto.TerminalDto;
import com.bnt.bcp.dto.TerminalToggleDto;

import java.util.List;

public interface TerminalService {

    Integer createTerminal(DeviceBaseDto deviceBaseDto);

    DeviceBaseDto getTerminalById(Integer id);

    List<DeviceBaseDto> getAllTerminals();

    Integer updateTerminal(DeviceBaseDto deviceBaseDto);

    Integer updateTerminalToggle(Integer id, TerminalToggleDto terminalToggleDto);

    void deleteTerminal(Integer id);
}
