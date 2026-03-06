package com.bnt.iso.tango.services;

import com.bnt.iso.tango.entity.IsoMessageRequest;
import com.bnt.iso.tango.entity.IsoMessageResponse;
import com.bnt.iso.tango.entity.MtiApiCatalog;
import com.bnt.iso.tango.entity.MtiHistory;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public interface IsoMessageService {

    List<IsoMessageRequest> addIsoMessageRequest(Map<String, String> requestBody, String mti);

    List<IsoMessageResponse> addIsoMessageResponse(Map<String, String> responseBody, String mti);

    Map<String, String> getResponseByMti(String mti);

    List<IsoMessageResponse> getAllResponseByMti(String mti);

    List<IsoMessageRequest> getAllRequestByMti(String mti);

    List<MtiHistory> getAllMtiHistoryByMti(String mti);

    List<MtiHistory> getAllMtiHistoryByTime(String mti);

    List<MtiHistory> getAllMtiHistoryByStatus(String status);

    List<MtiHistory> getMtiHistoryByTimeRange(String mti, LocalDateTime start, LocalDateTime end);

    List<MtiApiCatalog> getMtiApis();

    MtiApiCatalog createOrUpdateMtiApi(MtiApiCatalog payload);

    MtiApiCatalog updateMtiApiById(Long id, MtiApiCatalog payload);

    List<MtiHistory> getLatestMtiHistory(int limit);

    void deleteMtiHistory(Long id);

    void updateMtiHistory(Long id, MtiHistory mtiHistory);
}
