package com.bnt.bcp.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")
                .allowedOrigins( 
                          "http://localhost:4200"
                )
                .allowedMethods("GET", "POST", "PUT", "PATCH","DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true);
    }
    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        
        registry.addViewController("/{spring:\\w+}")
                .setViewName("forward:/index.html");

        registry.addViewController("/**/{spring:\\w+}")
                .setViewName("forward:/index.html");

        registry.addViewController("/{spring:\\w+}/**{spring:?!(\\.js|\\.css|\\.png|\\.jpg)$}")
                .setViewName("forward:/index.html");
    }

}
