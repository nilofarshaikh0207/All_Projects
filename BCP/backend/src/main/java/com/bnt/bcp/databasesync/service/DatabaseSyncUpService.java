package com.bnt.bcp.databasesync.service;

import com.bnt.bcp.databasesync.dto.DatabaseSyncUpDto;
import com.bnt.bcp.databasesync.dto.FilterDataDto;


public interface DatabaseSyncUpService {

    DatabaseSyncUpDto getDataFromHSM(FilterDataDto filterDataDto);

    DatabaseSyncUpDto getDataFromAtm(FilterDataDto filterDataDto);

    DatabaseSyncUpDto getDataFromSwitch(FilterDataDto filterDataDto);

}
