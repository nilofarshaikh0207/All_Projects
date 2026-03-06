package com.bnt.iso.tango;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.web.servlet.support.SpringBootServletInitializer;

@SpringBootApplication
public class TangoApplication extends SpringBootServletInitializer {

	private static final Logger log = LoggerFactory.getLogger(TangoApplication.class);

	@Override
	protected SpringApplicationBuilder configure(SpringApplicationBuilder builder) {
		return builder.sources(TangoApplication.class);
	}

	public static void main(String[] args) {
		SpringApplication.run(TangoApplication.class, args);
		log.info("[TangoApplication | STARTUP] 🚀 Tango Client started on port 64454 and connecting to L3...");
	}
}
