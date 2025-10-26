package com.shodhacode.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {
    // Allow only the frontend development origin and enable credentials.
    // Using allowedOrigins("*") together with allowCredentials(true) prevents
    // the Access-Control-Allow-Origin header from being set, so explicitly
    // list the allowed origin used by Vite (http://localhost:5173).
    // Use /** here because the application sets a servlet context path (/api)
    // so mappings should be applied relative to the dispatcher's mapping.
    registry.addMapping("/**")
        .allowedOrigins("http://localhost:5173")
        .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
        .allowedHeaders("*")
        .allowCredentials(true)
        .maxAge(3600);

    // Keep a permissive mapping for non-API static resources if needed
    registry.addMapping("/static/**")
        .allowedOrigins("http://localhost:5173")
        .allowedMethods("GET", "OPTIONS")
        .allowedHeaders("*")
        .maxAge(3600);
    }
    
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Configure static resources to be served only from /static/** path
        // This prevents conflicts with API endpoints
        registry.addResourceHandler("/static/**")
                .addResourceLocations("classpath:/static/", "classpath:/public/")
                .setCachePeriod(3600);
        
        // Configure H2 console resources if needed
        registry.addResourceHandler("/h2-console/**")
                .addResourceLocations("classpath:/META-INF/resources/webjars/");
    }
}