package com.bnt.iso.tango.controller;

import com.bnt.iso.tango.entity.IsoMessageRequest;
import com.bnt.iso.tango.entity.IsoMessageResponse;
import com.bnt.iso.tango.entity.MtiApiCatalog;
import com.bnt.iso.tango.entity.MtiHistory;
import com.bnt.iso.tango.listener.TangoMessageHandler;
import com.bnt.iso.tango.services.IsoMessageService;
import com.bnt.iso.tango.services.DelayConfigService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Callable;

@RestController
@RequestMapping("/isoTango")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class IsoMessageTangoController {
    private static final Logger log = LoggerFactory.getLogger(IsoMessageTangoController.class);

    private final IsoMessageService isoMessageService;
    private final DelayConfigService delayConfigService;

    @Value("${tango.tcp.server.port}")
    private String tangoPort;

    @Value("${l3.port}")
    private String l3Port;

    @Value("${l3.host}")
    private String ip;

    @PostMapping("/addResponse")
    public void addResponseISO(@RequestBody Map<String, String> requestBody, @RequestParam String mti) {
        isoMessageService.addIsoMessageResponse(requestBody, mti);
    }

    @GetMapping("/getResponse/{mti}")
    public List<IsoMessageResponse> getAllResponseByMti(@PathVariable String mti) {
        return isoMessageService.getAllResponseByMti(mti);
    }

    @GetMapping("/getRequest/{mti}")
    public List<IsoMessageRequest> getAllRequestByMti(@PathVariable String mti) {
        return isoMessageService.getAllRequestByMti(mti);
    }

    @GetMapping("/mti/{mti}")
    public List<MtiHistory> getAllByMti(@PathVariable String mti) {
        return isoMessageService.getAllMtiHistoryByMti(mti);
    }

    @GetMapping("/mti/{mti}/time")
    public List<MtiHistory> getAllByMtiTime(@PathVariable String mti) {
        return isoMessageService.getAllMtiHistoryByTime(mti);
    }

    @GetMapping("/status/{status}")
    public List<MtiHistory> getAllByStatus(@PathVariable String status) {
        return isoMessageService.getAllMtiHistoryByStatus(status);
    }

    @GetMapping("/mti/{mti}/range")
    public List<MtiHistory> getByMtiAndTimeRange(@PathVariable String mti,
                                                 @RequestParam("start") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime start,
                                                 @RequestParam("end") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime end) {
        return isoMessageService.getMtiHistoryByTimeRange(mti, start, end);
    }

    @GetMapping("/mti/latest")
    public List<MtiHistory> getLatest(@RequestParam(value = "limit", defaultValue = "1") int limit) {
        return isoMessageService.getLatestMtiHistory(limit);
    }

    @GetMapping("/getConfigs")
    public Map<String, String> getConfigs() {
        Map<String, String> configs = new HashMap<>();

        configs.put("Tango Port", tangoPort);
        configs.put("L3 Port", l3Port);
        configs.put("Ip", ip);
        return configs;
    }

    @GetMapping("/getByteArray")
    public Map<String, String> byteArrays() {
        Map<String, String> byteArray = new HashMap<>();

        byteArray.put("Request Byte []", TangoMessageHandler.requestByteArray);
        byteArray.put("Response Byte []", TangoMessageHandler.responseByteArray);
        return byteArray;
    }

    @GetMapping("/getByteArrayDelayed")
    public Map<String, String> byteArraysDelayed() throws InterruptedException {
        boolean isGlobal = delayConfigService.isCheck();
        if (!isGlobal) {
            int claimedDelay = delayConfigService.claimSingleDelay();
            if (claimedDelay > 0) {
                log.info("[Controller | SINGLE-DELAY] This thread sleeping {}s. Others proceed freely.", claimedDelay);
                Thread.sleep(claimedDelay * 1000L);
            }
        } else {
            log.info("[Controller | GLOBAL-DELAY] Thread entering global delay gate.");
            delayConfigService.applyGlobalDelay();
        }

        Map<String, String> byteArray = new HashMap<>();
        byteArray.put("Request Byte []", TangoMessageHandler.requestByteArray);
        byteArray.put("Response Byte []", TangoMessageHandler.responseByteArray);
        return byteArray;
    }

    @GetMapping("/getMtiApis")
    public List<MtiApiCatalog> getMtiApis() {
        return isoMessageService.getMtiApis();
    }

    @PostMapping("/mtiApi")
    public MtiApiCatalog createOrUpdateMtiApi(@RequestBody MtiApiCatalog payload) {
        return isoMessageService.createOrUpdateMtiApi(payload);
    }

    @PutMapping("/mtiApi/{id}")
    public MtiApiCatalog updateMtiApi(@PathVariable Long id, @RequestBody MtiApiCatalog payload) {
        return isoMessageService.updateMtiApiById(id, payload);
    }

    @GetMapping("/timeout")
    public Map<String, Object> getTimeoutSeconds() {
        return Map.of("seconds", delayConfigService.getTimeoutSeconds(), "check", delayConfigService.isCheck());
    }

    @PostMapping("/timeout")
    public Map<String, Object> setTimeoutSeconds(@RequestParam("seconds") int seconds, @RequestParam("check") boolean check) {
        delayConfigService.setTimeoutSeconds(seconds, check);
        return Map.of("seconds", delayConfigService.getTimeoutSeconds(), "check", delayConfigService.isCheck(), "status", "updated");
    }

    @DeleteMapping("/mti/history/{id}")
    public String deleteMtiHistory(@PathVariable Long id) {
        isoMessageService.deleteMtiHistory(id);
        return "Transaction deleted successfully";
    }

    @PutMapping("/mti/history/{id}")
    public String updateMtiHistory(@PathVariable Long id, @RequestBody MtiHistory mtiHistory) {
        isoMessageService.updateMtiHistory(id, mtiHistory);
        return "Transaction updated successfully";
    }
}
