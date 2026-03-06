package com.bnt.iso.tango.serializer;

import org.jpos.iso.ISOUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.integration.ip.tcp.serializer.AbstractByteArraySerializer;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.ByteBuffer;

/**
 * L3CompatibleSerializer - Enhanced with detailed logging
 * Handles 2-byte Big-Endian length header for L3 communication
 *
 * Message Format: [2-byte length header][ISO message payload]
 * Header: Big-Endian unsigned short (0-65535)
 */
public class L3CompatibleSerializer extends AbstractByteArraySerializer {

    private static final Logger log = LoggerFactory.getLogger(L3CompatibleSerializer.class);

    private static final int HEADER_SIZE = 2; // 2-byte length header (Big-Endian)
    private int maxMessageSize = 8192; // Default 8KB, adjustable

    public L3CompatibleSerializer() {
        log.info("[L3-SERIALIZER] ========================================");
        log.info("[L3-SERIALIZER] ✅ Initialized Successfully");
        log.info("[L3-SERIALIZER] 📏 Header Size: {} bytes (Big-Endian)", HEADER_SIZE);
        log.info("[L3-SERIALIZER] 📦 Max Message Size: {} bytes", maxMessageSize);
        log.info("[L3-SERIALIZER] ========================================");
    }

    /**
     * Set maximum allowed message size
     */
    public void setMaxMessageSize(int maxMessageSize) {
        this.maxMessageSize = maxMessageSize;
        log.info("[L3-SERIALIZER] 📦 Max message size updated to: {} bytes", maxMessageSize);
    }

    // =============================================================
    // 🔹 SERIALIZE: Send message TO L3
    // =============================================================
    @Override
    public void serialize(byte[] bytes, OutputStream outputStream) throws IOException {
        if (bytes == null || bytes.length == 0) {
            log.warn("[L3-SERIALIZER] ⚠️ Attempting to send empty message - skipping");
            return;
        }

        if (bytes.length > maxMessageSize) {
            String error = String.format("Message size %d exceeds maximum allowed size %d",
                    bytes.length, maxMessageSize);
            log.error("[L3-SERIALIZER] ❌ {}", error);
            throw new IOException(error);
        }

        // Create 2-byte Big-Endian length header
        byte[] header = ByteBuffer.allocate(HEADER_SIZE)
                .putShort((short) bytes.length)
                .array();

        log.info("[L3-SERIALIZER] ═══════════════════════════════════════");
        log.info("[L3-SERIALIZER] 📤 SENDING MESSAGE TO L3");
        log.info("[L3-SERIALIZER] ═══════════════════════════════════════");
        log.info("[L3-SERIALIZER] 📏 Header: [{}] = {} bytes",
                String.format("%02X %02X", header[0] & 0xFF, header[1] & 0xFF), bytes.length);
        log.info("[L3-SERIALIZER] 📦 Payload Size: {} bytes", bytes.length);

        // Log first 40 bytes for debugging
        int previewLen = Math.min(40, bytes.length);
        StringBuilder firstBytes = new StringBuilder();
        for (int i = 0; i < previewLen; i++) {
            firstBytes.append(String.format("%02X ", bytes[i] & 0xFF));
        }
        log.info("[L3-SERIALIZER] 🔍 First {} bytes: {}", previewLen, firstBytes.toString().trim());

        // Log last 40 bytes if message is long
        if (bytes.length > 80) {
            StringBuilder lastBytes = new StringBuilder();
            int startLast = bytes.length - Math.min(40, bytes.length - previewLen);
            for (int i = startLast; i < bytes.length; i++) {
                lastBytes.append(String.format("%02X ", bytes[i] & 0xFF));
            }
            log.info("[L3-SERIALIZER] 🔍 Last ~40 bytes: {}", lastBytes.toString().trim());
        }

        // Check for Field 55 (ICC/EMV data) in the message
        detectAndLogField55(bytes, "OUTGOING");

        // Write header + payload to stream
        try {
            outputStream.write(header);
            outputStream.write(bytes);
            outputStream.flush();

            log.info("[L3-SERIALIZER] ✅ Successfully sent {} bytes (+{} header = {} total) to L3",
                    bytes.length, HEADER_SIZE, bytes.length + HEADER_SIZE);
            log.info("[L3-SERIALIZER] ═══════════════════════════════════════");

        } catch (IOException e) {
            log.error("[L3-SERIALIZER] ❌ Failed to send message: {}", e.getMessage());
            throw e;
        }
    }

    // =============================================================
    // 🔹 DESERIALIZE: Receive message FROM L3
    // =============================================================
    @Override
    public byte[] deserialize(InputStream inputStream) throws IOException {
        log.info("[L3-SERIALIZER] ═══════════════════════════════════════");
        log.info("[L3-SERIALIZER] 📥 WAITING TO RECEIVE MESSAGE FROM L3");
        log.info("[L3-SERIALIZER] ═══════════════════════════════════════");

        // ============================================================
        // STEP 1: Read 2-byte length header
        // ============================================================
        byte[] headerBytes = new byte[HEADER_SIZE];
        int totalRead = 0;

        while (totalRead < HEADER_SIZE) {
            int bytesRead = inputStream.read(headerBytes, totalRead, HEADER_SIZE - totalRead);
            if (bytesRead < 0) {
                String error = String.format("Stream closed while reading header (read %d of %d bytes)",
                        totalRead, HEADER_SIZE);
                log.error("[L3-SERIALIZER] ❌ {}", error);
                throw new IOException(error);
            }
            totalRead += bytesRead;
            log.debug("[L3-SERIALIZER] 📖 Read {} bytes of header ({}/{})", bytesRead, totalRead, HEADER_SIZE);
        }

        // ============================================================
        // STEP 2: Parse length from Big-Endian header
        // ============================================================
        int messageLength = ByteBuffer.wrap(headerBytes).getShort() & 0xFFFF;
        String headerHex = String.format("%02X %02X", headerBytes[0] & 0xFF, headerBytes[1] & 0xFF);

        log.info("[L3-SERIALIZER] 📏 Header Received: [{}]", headerHex);
        log.info("[L3-SERIALIZER] 📏 Decoded Length: {} bytes", messageLength);

        // ============================================================
        // STEP 3: Validate message length
        // ============================================================
        if (messageLength <= 0) {
            String error = String.format("Invalid message length: %d (header bytes: %s)",
                    messageLength, headerHex);
            log.error("[L3-SERIALIZER] ❌ {}", error);
            throw new IOException(error);
        }

        if (messageLength > maxMessageSize) {
            String error = String.format("Message length %d exceeds maximum allowed %d",
                    messageLength, maxMessageSize);
            log.error("[L3-SERIALIZER] ❌ {}", error);
            throw new IOException(error);
        }

        // ============================================================
        // STEP 4: Read message payload
        // ============================================================
        byte[] data = new byte[messageLength];
        totalRead = 0;

        while (totalRead < messageLength) {
            int bytesRead = inputStream.read(data, totalRead, messageLength - totalRead);
            if (bytesRead < 0) {
                String error = String.format("Stream closed while reading payload. Expected %d bytes, received %d",
                        messageLength, totalRead);
                log.error("[L3-SERIALIZER] ❌ {}", error);
                throw new IOException(error);
            }
            totalRead += bytesRead;
            log.debug("[L3-SERIALIZER] 📖 Read {} bytes of payload ({}/{})",
                    bytesRead, totalRead, messageLength);
        }

        log.info("[L3-SERIALIZER] ✅ Successfully received {} bytes from L3", messageLength);

        // ============================================================
        // STEP 5: Log preview of received data
        // ============================================================
        int previewLength = Math.min(40, messageLength);
        StringBuilder preview = new StringBuilder();
        for (int i = 0; i < previewLength; i++) {
            preview.append(String.format("%02X ", data[i] & 0xFF));
        }
        log.info("[L3-SERIALIZER] 🔍 First {} bytes: {}{}",
                previewLength,
                preview.toString().trim(),
                messageLength > previewLength ? "..." : "");

        // Check for Field 55 in received message
        detectAndLogField55(data, "INCOMING");

        log.info("[L3-SERIALIZER] ═══════════════════════════════════════");

        return data;
    }

    // =============================================================
    // 🔹 HELPER: Detect and log Field 55 (ICC/EMV data)
    // =============================================================
    /**
     * Detects Field 55 in the message by looking for common LLL prefixes
     * Field 55 typically uses IFA_LLLBINARY format:
     * - 3 ASCII digits for length (e.g., "103")
     * - Followed by raw binary EMV data
     */
    private void detectAndLogField55(byte[] rawBytes, String direction) {
        try {
            String hexMsg = ISOUtil.hexString(rawBytes);

            // Common Field 55 lengths in EMV transactions (100-120 bytes typical)
            String[] commonLengths = {
                    "100", "101", "102", "103", "104", "105", "106", "107", "108", "109",
                    "110", "111", "112", "113", "114", "115", "116", "117", "118", "119", "120"
            };

            for (String lenStr : commonLengths) {
                // Convert ASCII length to hex (e.g., "103" -> "313033")
                String lenHex = ISOUtil.hexString(lenStr.getBytes());
                int hexPos = hexMsg.indexOf(lenHex);

                if (hexPos >= 0) {
                    int bytePos = hexPos / 2;
                    int declaredLen = Integer.parseInt(lenStr);

                    log.info("[L3-SERIALIZER] ─────────────────────────────────────");
                    log.info("[L3-SERIALIZER] 🔍 FIELD 55 DETECTED ({})", direction);
                    log.info("[L3-SERIALIZER] ─────────────────────────────────────");
                    log.info("[L3-SERIALIZER] 📍 LLL Prefix: '{}' at byte offset {}", lenStr, bytePos);
                    log.info("[L3-SERIALIZER] 📏 Declared Length: {} bytes", declaredLen);

                    // Show the EMV data following the LLL prefix
                    int dataStart = bytePos + 3; // After 3-byte ASCII length
                    if (dataStart < rawBytes.length) {
                        int availableBytes = rawBytes.length - dataStart;
                        int previewLen = Math.min(40, Math.min(declaredLen, availableBytes));

                        StringBuilder dataPreview = new StringBuilder();
                        for (int i = 0; i < previewLen; i++) {
                            dataPreview.append(String.format("%02X ", rawBytes[dataStart + i] & 0xFF));
                        }

                        log.info("[L3-SERIALIZER] 🔍 EMV Data Preview (first {} bytes): {}{}",
                                previewLen,
                                dataPreview.toString().trim(),
                                declaredLen > previewLen ? "..." : "");

                        // Verify we have enough bytes
                        if (availableBytes >= declaredLen) {
                            log.info("[L3-SERIALIZER] ✅ Complete Field 55 data present ({} bytes)", declaredLen);
                        } else {
                            log.warn("[L3-SERIALIZER] ⚠️ Incomplete Field 55 data (expected {}, available {})",
                                    declaredLen, availableBytes);
                        }
                    } else {
                        log.warn("[L3-SERIALIZER] ⚠️ LLL prefix found but no data follows");
                    }

                    log.info("[L3-SERIALIZER] ─────────────────────────────────────");

                    // Only log first match to avoid spam
                    return;
                }
            }

            // If we get here, Field 55 was not detected
            log.debug("[L3-SERIALIZER] 📝 Field 55 not detected in {} message", direction);

        } catch (Exception e) {
            log.debug("[L3-SERIALIZER] Error detecting Field 55: {}", e.getMessage());
        }
    }
}