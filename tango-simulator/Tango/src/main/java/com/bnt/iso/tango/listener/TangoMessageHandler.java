package com.bnt.iso.tango.listener;

import com.bnt.iso.tango.entity.IsoMessageRequest;
import com.bnt.iso.tango.entity.IsoMessageResponse;
import com.bnt.iso.tango.entity.MtiHistory;
import com.bnt.iso.tango.repository.MtiHistoryRepository;
import com.bnt.iso.tango.services.IsoMessageService;
import com.bnt.iso.tango.services.DelayConfigService;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.jpos.iso.ISOMsg;
import org.jpos.iso.ISOUtil;
import org.jpos.iso.ISOException;
import org.jpos.iso.packager.GenericPackager;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.integration.annotation.ServiceActivator;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.support.MessageBuilder;
import org.springframework.stereotype.Component;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.*;

@Component
@RequiredArgsConstructor
public class TangoMessageHandler {

    private static final Logger log = LoggerFactory.getLogger(TangoMessageHandler.class);

    private final ObjectMapper objectMapper;
    private final IsoMessageService isoMessageService;
    private final MtiHistoryRepository mtiHistoryRepository;
    private final DelayConfigService delayConfigService;

    @Qualifier("toL3OutputChannel")
    private final MessageChannel toL3OutputChannel;

    @Value("${tango.tcp.connection.key}")
    private String connectionKey;

    public static String requestByteArray;
    public static String responseByteArray;

    // Binary fields: 35 (Track2), 36 (Track3), 52 (PIN), 55 (ICC/EMV data)
    private static final Set<Integer> BINARY_FIELDS = new HashSet<>(Arrays.asList(35, 36, 52, 55));
    private static final int MAX_DB_FIELD_LENGTH = 2048;

    public static final Map<Integer, Integer> FIXED_LENGTHS;
    static {
        Map<Integer, Integer> m = new HashMap<>();
        m.put(3, 6);
        m.put(4, 12);
        m.put(7, 10);
        m.put(11, 6);
        m.put(12, 6);
        m.put(13, 4);
        m.put(14, 4);
        m.put(22, 3);
        m.put(23, 3);
        m.put(37, 12);
        m.put(41, 8);
        m.put(43, 40);
        m.put(49, 3);
        m.put(39, 3);
        FIXED_LENGTHS = Collections.unmodifiableMap(m);
    }

    @ServiceActivator(inputChannel = "inboundFromL3Channel")
    public void handleIncoming(byte[] payload) {
        try {
            log.info("[Tango | RECEIVE] From L3 [{}]: {}", connectionKey, ISOUtil.hexString(payload));
            requestByteArray = ISOUtil.hexString(payload);

            InputStream packagerStream = getClass().getResourceAsStream("/iso/iso87ascii.xml");
            if (packagerStream == null) {
                log.error("[Tango | ERROR] Packager not found");
                sendResponse("PACKAGER_NOT_FOUND".getBytes(StandardCharsets.UTF_8));
                return;
            }

            GenericPackager packager = new GenericPackager(packagerStream);
            ISOMsg request = new ISOMsg();
            request.setPackager(packager);

            boolean unpacked = false;
            try {
                request.unpack(payload);
                unpacked = true;
            } catch (Exception unpackEx) {
                log.error("[Tango | ERROR] Failed to unpack incoming ISO message (strict packager): {}",
                        unpackEx.getMessage(), unpackEx);

                try {
                    log.warn("[Tango | RECOVER] Attempting relaxed unpack (treat field 2 as LLCHAR)");
                    GenericPackager relaxed = createRelaxedPackager("/iso/iso87ascii.xml", "2");
                    ISOMsg relaxedMsg = new ISOMsg();
                    relaxedMsg.setPackager(relaxed);
                    relaxedMsg.unpack(payload);
                    request = relaxedMsg;
                    unpacked = true;
                    log.warn("[Tango | RECOVER] Relaxed unpack succeeded");
                } catch (Exception relaxedEx) {
                    log.error("[Tango | RECOVER] Relaxed unpack failed: {}", relaxedEx.getMessage(), relaxedEx);
                }
            }

            if (!unpacked) {
                scanForPotentialLLLPrefixes(payload);
                sendResponse("ISO_UNPACK_ERROR".getBytes(StandardCharsets.UTF_8));
                return;
            }

            String requestMTI = request.getMTI();
            Map<String, String> requestMap = extractFields(request);
            Map<String, String> requestMapForSave = truncateMapValues(requestMap, MAX_DB_FIELD_LENGTH);

            try {
                isoMessageService.addIsoMessageRequest(requestMapForSave, requestMTI);
            } catch (Exception ex) {
                log.warn("[Tango | WARN] Persisting request failed: {}", ex.getMessage());
            }

            List<IsoMessageRequest> reqList = isoMessageService.getAllRequestByMti(requestMTI);

            String responseMTI = getResponseMTI(requestMTI);
            Map<String, String> responseMap = isoMessageService.getResponseByMti(responseMTI);

            if (responseMap == null)
                responseMap = new LinkedHashMap<>();

            String responseCode = responseMap.get("39");
            if (!"0800".equals(requestMTI)) {
                if (responseCode == null || responseCode.isEmpty()) {
                    log.warn("[Tango | WARN] DE39 missing – setting default '000'");
                    responseCode = "000";
                    responseMap.put("39", responseCode);
                }

                if (requestMTI.startsWith("01") || requestMTI.startsWith("02") || requestMTI.startsWith("04")) {
                    if (requestMap.containsKey("49")) {
                        String currencyCode = requestMap.get("49");
                        if (currencyCode.length() == 3) {
                            responseMap.put("49", currencyCode);
                        }
                    } else {
                        responseMap.put("49", "826");
                    }
                }
            }

            overlayRequestFields(requestMap, responseMap);
            sanitizeFixedFields(responseMap, responseMTI);

            removeProblematicField54(responseMap);
            logField55Data("REQUEST", requestMap.get("55"));
            logField55Data("RESPONSE", responseMap.get("55"));

            try {
                isoMessageService.addIsoMessageResponse(truncateMapValues(responseMap, MAX_DB_FIELD_LENGTH),
                        responseMTI);
            } catch (Exception ex) {
                log.warn("[Tango | WARN] Persisting response failed: {}", ex.getMessage());
            }

            List<IsoMessageResponse> respList = isoMessageService.getAllResponseByMti(responseMTI);

            try {
                mtiHistoryRepository.save(MtiHistory.builder()
                        .mti(requestMTI)
                        .requestJson(objectMapper.writeValueAsString(reqList))
                        .responseJson(objectMapper.writeValueAsString(respList))
                        .status(responseCode.equals("000") || responseCode.equals("085") ? "Success" : "Reject")
                        .createdAt(LocalDateTime.now())
                        .build());
            } catch (Exception ex) {
                log.warn("[Tango | WARN] Saving MTI history failed: {}", ex.getMessage());
            }

            byte[] respBytes = packResponse(responseMap, responseMTI, packager);
            responseByteArray = ISOUtil.hexString(respBytes);

            boolean isGlobal = delayConfigService.isCheck();
            if (!isGlobal) {
                int claimedDelay = delayConfigService.claimSingleDelay();
                if (claimedDelay > 0) {
                    log.info("[Tango | SINGLE-DELAY] This thread sleeping {}s. Other threads proceed freely.", claimedDelay);
                    Thread.sleep(claimedDelay * 1000L);
                }
            } else {
                log.info("[Tango | GLOBAL-DELAY] Thread entering global delay gate.");
                delayConfigService.applyGlobalDelay();
            }

            sendResponse(respBytes);

        } catch (Exception e) {
            log.error("[Tango | ERROR] Failed to process message", e);
            sendResponse("ISO_ERROR".getBytes(StandardCharsets.UTF_8));
        }
    }

    // ---------------- Helper Methods ----------------

    private Map<String, String> extractFields(ISOMsg request) {
        Map<String, String> map = new LinkedHashMap<>();
        for (int i = 2; i <= request.getMaxField(); i++) {
            if (!request.hasField(i))
                continue;
            try {
                if (BINARY_FIELDS.contains(i)) {
                    byte[] bytes = request.getBytes(i);
                    if (bytes != null) {
                        String hexValue = ISOUtil.hexString(bytes);
                        map.put(String.valueOf(i), hexValue);
                        log.info("[Tango | EXTRACT] Field {} (binary): {} bytes -> HEX: {}",
                                i, bytes.length, hexValue.substring(0, Math.min(40, hexValue.length())) + "...");
                    } else {
                        map.put(String.valueOf(i), null);
                    }
                } else {
                    String s = request.getString(i);
                    map.put(String.valueOf(i), s);
                }
            } catch (Exception ex) {
                log.warn("[Tango | WARN] Cannot read field {}: {}", i, ex.getMessage());
            }
        }
        return map;
    }

    private void overlayRequestFields(Map<String, String> requestMap, Map<String, String> responseMap) {
        for (Map.Entry<String, String> e : requestMap.entrySet()) {
            String fieldId = e.getKey();
            String requestValue = e.getValue();

            // Only overlay if the response template already contains this field
            if (responseMap.containsKey(fieldId) && requestValue != null && !requestValue.isEmpty()) {
                responseMap.put(fieldId, requestValue);
            }
        }
    }

    private byte[] packResponse(Map<String, String> responseMap, String responseMTI, GenericPackager packager)
            throws Exception {
        ISOMsg response = new ISOMsg();
        response.setPackager(packager);
        response.setMTI(responseMTI);

        if (responseMap.containsKey("2")) {
            String pan = responseMap.get("2");
            if (pan != null) {
                String digits = pan.replaceAll("\\D+", "");
                if (digits.length() == 0) {
                    log.warn(
                            "[Tango | PACK] Field 2 (PAN) contains no digits - removing field to avoid LLNUM parse error");
                    responseMap.remove("2");
                } else if (!digits.equals(pan)) {
                    log.warn("[Tango | PACK] Field 2 contained non-digits; using extracted digits for packing.");
                    responseMap.put("2", digits);
                }
            }
        }

        for (Map.Entry<String, String> e : responseMap.entrySet()) {
            int fieldId;
            try {
                fieldId = Integer.parseInt(e.getKey());
            } catch (NumberFormatException ex) {
                log.warn("[Tango | WARN] Invalid field id '{}'", e.getKey());
                continue;
            }

            String value = e.getValue();
            if (value == null || value.isEmpty())
                continue;

            if (BINARY_FIELDS.contains(fieldId)) {
                String hex = value.replaceAll("\\s+", "").toUpperCase();
                if (!isValidHex(hex)) {
                    log.error("[Tango | ERROR] Field {} contains ASCII TEXT, not HEX!", fieldId);
                    byte[] asciiBytes = value.getBytes(StandardCharsets.ISO_8859_1);
                    response.set(fieldId, asciiBytes);
                    continue;
                }
                if ((hex.length() & 1) == 1)
                    hex = "0" + hex;
                byte[] data = ISOUtil.hex2byte(hex);
                response.set(fieldId, data);
            } else {
                if (FIXED_LENGTHS.containsKey(fieldId)) {
                    int fl = FIXED_LENGTHS.get(fieldId);
                    if (value.length() > fl)
                        value = value.substring(0, fl);
                    else if (value.length() < fl)
                        value = String.format("%-" + fl + "s", value);
                }
                response.set(fieldId, value);
            }
        }

        byte[] packed = response.pack();
        verifyPackedField55(packed, responseMap);

        return packed;
    }

    private boolean isValidHex(String s) {
        if (s == null || s.isEmpty())
            return false;
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (!((c >= '0' && c <= '9') || (c >= 'A' && c <= 'F') || (c >= 'a' && c <= 'f')))
                return false;
        }
        return true;
    }

    private void logField55Data(String label, String field55Value) {
        if (field55Value == null) {
            log.info("[Tango | F55-{}] Field 55 is NULL", label);
            return;
        }
        log.info("[Tango | F55-{}] ═══════════════════════════════════", label);
        log.info("[Tango | F55-{}] Field 55 length: {} characters", label, field55Value.length());
        String preview = field55Value.substring(0, Math.min(60, field55Value.length()));
        log.info("[Tango | F55-{}] First 60 chars: {}", label, preview);

        if (isValidHex(field55Value)) {
            log.info("[Tango | F55-{}] ✅ Content type: VALID HEX", label);
            log.info("[Tango | F55-{}] Binary length: {} bytes", label, field55Value.length() / 2);
        } else {
            log.error("[Tango | F55-{}] ❌ Content type: ASCII TEXT (WRONG!)", label);
        }
        log.info("[Tango | F55-{}] ═══════════════════════════════════", label);
    }

    private void sendResponse(byte[] payload) {
        log.info("[Tango | SEND] Sending {} bytes to L3", payload.length);
        toL3OutputChannel.send(MessageBuilder.withPayload(payload).build());
        log.info("[Tango | SEND] ✓ Response sent successfully");
    }

    private String getResponseMTI(String requestMTI) {
        if (requestMTI == null || requestMTI.length() != 4)
            return "9999";
        char[] chars = requestMTI.toCharArray();
        chars[2] += 1;
        chars[3] = '0';
        return new String(chars);
    }

    private Map<String, String> truncateMapValues(Map<String, String> src, int maxLen) {
        Map<String, String> copy = new LinkedHashMap<>();
        for (Map.Entry<String, String> e : src.entrySet()) {
            String v = e.getValue();
            copy.put(e.getKey(), (v != null && v.length() > maxLen) ? v.substring(0, maxLen) : v);
        }
        return copy;
    }

    private void sanitizeFixedFields(Map<String, String> responseMap, String mti) {

        // --- DE43 sanitize (always) ---
        String de43 = responseMap.get("43");
        if (de43 != null) {
            de43 = de43.replace("&amp;", "&").trim();
            if (de43.length() > 40)
                de43 = de43.substring(0, 40);
            else if (de43.length() < 40)
                de43 = String.format("%-40s", de43);
            responseMap.put("43", de43);
        }

        // --- Skip DE39 & DE49 for MTI 0810 ---
        if (!"0810".equals(mti)) {

            // DE49
            String de49 = responseMap.get("49");
            if (de49 == null || de49.length() != 3) {
                responseMap.put("49", "826");
            }
        }
    }

    private void removeProblematicField54(Map<String, String> responseMap) {
        String field54 = responseMap.get("54");
        if (field54 == null || field54.isEmpty())
            return;
        boolean looksLikeLLLPrefix = field54.length() >= 3
                && Character.isDigit(field54.charAt(0))
                && Character.isDigit(field54.charAt(1))
                && Character.isDigit(field54.charAt(2));
        boolean field55Exists = responseMap.containsKey("55") && responseMap.get("55") != null;
        if (field55Exists && looksLikeLLLPrefix) {
            log.warn("[Tango | FIX] Removing Field 54 to prevent L3 mis-parsing before Field 55");
            responseMap.remove("54");
        }
    }

    private void scanForPotentialLLLPrefixes(byte[] raw) {
        try {
            log.error("[Tango | SCAN] Scanning for LLL prefixes in {} byte payload", raw.length);
            for (int i = 0; i < raw.length - 4; i++) {
                if (raw[i] >= '0' && raw[i] <= '9' &&
                        raw[i + 1] >= '0' && raw[i + 1] <= '9' &&
                        raw[i + 2] >= '0' && raw[i + 2] <= '9') {

                    int len = ((raw[i] - '0') * 100) + ((raw[i + 1] - '0') * 10) + (raw[i + 2] - '0');
                    log.error("[Tango | SCAN] Found LLL '{}' at offset {} -> declared length={}",
                            new String(raw, i, 3, StandardCharsets.US_ASCII), i, len);

                    int start = Math.max(0, i - 20);
                    int end = Math.min(raw.length, i + 3 + Math.min(40, len + 10));
                    log.error("[Tango | SCAN] Context (offset {}..{}):\n{}",
                            start, end, ISOUtil.hexdump(raw, start, end - start));
                }
            }
        } catch (Exception ex) {
            log.debug("[Tango | SCAN] Scan error: {}", ex.getMessage());
        }
    }

    private GenericPackager createRelaxedPackager(String resourcePath, String fieldIdToRelax)
            throws IOException, ISOException {

        InputStream is = getClass().getResourceAsStream(resourcePath);
        if (is == null) {
            throw new FileNotFoundException("Packager resource not found: " + resourcePath);
        }

        String xml = new String(is.readAllBytes(), StandardCharsets.UTF_8);

        String regex = "(<isofield\\s+id=\"" + fieldIdToRelax + "\"[^>]*class=\")[^\"]*(\"[^>]*>)";
        xml = xml.replaceAll(regex, "$1org.jpos.iso.IFA_LLCHAR$2");

        InputStream modifiedStream = new ByteArrayInputStream(xml.getBytes(StandardCharsets.UTF_8));
        return new GenericPackager(modifiedStream);
    }

    private void verifyPackedField55(byte[] packed, Map<String, String> responseMap) {
        // Optional: verify if field 55 binary length matches expectations
        String f55 = responseMap.get("55");
        if (f55 != null && BINARY_FIELDS.contains(55)) {
            int expectedBytes = f55.length() / 2;
            log.info("[Tango | VERIFY] Packed Field 55 should be {} bytes", expectedBytes);
        }
    }
}
