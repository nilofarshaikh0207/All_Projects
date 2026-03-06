package com.bnt.iso.tango.config;

import com.bnt.iso.tango.listener.TangoMessageHandler;
import com.bnt.iso.tango.serializer.L3CompatibleSerializer;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationListener;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;
import org.springframework.integration.channel.DirectChannel;
import org.springframework.integration.channel.ExecutorChannel;
import org.springframework.integration.dsl.IntegrationFlow;
import org.springframework.integration.ip.dsl.Tcp;
import org.springframework.integration.ip.tcp.connection.*;
import org.springframework.messaging.MessageChannel;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

/**
 * TCP client configuration for Tango → L3 communication.
 */
@EnableScheduling
@Configuration
public class TcpClientConfig {

    private static final Logger log = LoggerFactory.getLogger(TcpClientConfig.class);

    @Value("${l3.host:localhost}")
    private String l3Host;

    @Value("${l3.port:8033}")
    private int l3Port;

    @Value("${tango.tcp.connection.key:bank}")
    private String connectionKey;

    private TcpNetClientConnectionFactory factory;

    // =============================================================
    // 🔹 Message Channels
    // =============================================================

//    @Bean
//    public MessageChannel inboundFromL3Channel() {
//        return new DirectChannel();
//    }

    @Bean
    public MessageChannel inboundFromL3Channel() {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
        executor.setCorePoolSize(20);
        executor.setMaxPoolSize(50);
        executor.setQueueCapacity(500);
        executor.setThreadNamePrefix("tango-inbound-");
        executor.initialize();

        return new ExecutorChannel(executor);
    }

    @Bean
    @Primary
    public MessageChannel toL3OutputChannel() {
        return new DirectChannel();
    }

    // =============================================================
    // 🔹 TCP Client Factory (Tango → L3)
    // =============================================================

    @Bean
    public TcpNetClientConnectionFactory tcpClientConnectionFactory() {
        log.info("[TANGO-CLIENT] Configuring TCP Client for L3 {}:{}", l3Host, l3Port);

        TcpNetClientConnectionFactory factory = new TcpNetClientConnectionFactory(l3Host, l3Port);

        L3CompatibleSerializer serializer = new L3CompatibleSerializer();
        serializer.setMaxMessageSize(8192);

        factory.setSerializer(serializer);
        factory.setDeserializer(serializer);
        factory.setSingleUse(false);
        factory.setSoKeepAlive(true);
        // Keep the connection open indefinitely unless manually closed
        factory.setSoTimeout(0);
/*
        // Establish connection asynchronously
        new Thread(() -> {
            try {
                Thread.sleep(3000);
                log.info("[TANGO-CLIENT] Connecting to L3...");
                factory.getConnection();
                log.info("[TANGO-CLIENT] ✅ Connected to L3 successfully");
            } catch (Exception e) {
                log.error("[TANGO-CLIENT] ❌ Failed to connect: {}", e.getMessage());
            }
        }, "Tango-L3-Client-Connector").start();
*/

        this.factory = factory;
        return factory;
    }

    // =============================================================
    // 🔹 Integration Flows
    // =============================================================

    /** Receive messages from L3 → Tango */
    @Bean
    public IntegrationFlow inboundFromL3Flow(
            TcpNetClientConnectionFactory factory,
            TangoMessageHandler tangoMessageHandler) {

        log.info("[TANGO-FLOW] Inbound (L3 → Tango) flow initialized");

        return IntegrationFlow.from(Tcp.inboundAdapter(factory))
                .channel(inboundFromL3Channel())
                .handle(tangoMessageHandler)
                .get();
    }

    /** Send responses Tango → L3 */
    @Bean
    public IntegrationFlow toL3Flow(TcpNetClientConnectionFactory factory) {
        log.info("[TANGO-FLOW] Outbound (Tango → L3) flow initialized");

        return IntegrationFlow.from(toL3OutputChannel())
                .handle(Tcp.outboundAdapter(factory))
                .get();
    }

    // =============================================================
    // 🔹 TCP Connection Event Listener
    // =============================================================

    @Bean
    public ApplicationListener<TcpConnectionEvent> tcpConnectionListener(TcpNetClientConnectionFactory factory) {
        return event -> {
            if (event instanceof TcpConnectionOpenEvent open) {
                log.info("=====================================================");
                log.info("[TANGO-EVENT] 🔗 Connection OPENED [{}]", open.getConnectionId());
                log.info("=====================================================");
            } else if (event instanceof TcpConnectionCloseEvent close) {
                log.warn("=====================================================");
                log.warn("[TANGO-EVENT] ❌ Connection CLOSED [{}]", close.getConnectionId());
                log.warn("=====================================================");
/*
                // Attempt asynchronous reconnect to keep the link alive
                new Thread(() -> {
                    try {
                        log.info("[TANGO-CLIENT] 🔄 Reconnecting to L3 after close...");
                        factory.getConnection();
                        log.info("[TANGO-CLIENT] ✅ Reconnected to L3 successfully");
                    } catch (Exception e) {
                        log.error("[TANGO-CLIENT] ❌ Reconnect failed: {}", e.getMessage());
                    }
                }, "Tango-L3-Reconnector").start();
*/
            } else if (event instanceof TcpConnectionExceptionEvent ex) {
                log.error("=====================================================");
                log.error("[TANGO-EVENT] ⚠️ Connection EXCEPTION: {}", ex.getCause().getMessage());
                log.error("=====================================================");
/*
                // Attempt asynchronous reconnect on exception as well
                new Thread(() -> {
                    try {
                        log.info("[TANGO-CLIENT] 🔄 Reconnecting to L3 after exception...");
                        factory.getConnection();
                        log.info("[TANGO-CLIENT] ✅ Reconnected to L3 successfully");
                    } catch (Exception e) {
                        log.error("[TANGO-CLIENT] ❌ Reconnect failed: {}", e.getMessage());
                    }
                }, "Tango-L3-Reconnector").start();
*/
            }
        };
    }

    @Scheduled(fixedDelay = 5000)
    public void ensureConnection() {
        try {
            factory.getConnection();
        } catch (Exception e) {
            log.warn("[TANGO-CLIENT] L3 not available yet. Retrying...");
        }
    }
}
