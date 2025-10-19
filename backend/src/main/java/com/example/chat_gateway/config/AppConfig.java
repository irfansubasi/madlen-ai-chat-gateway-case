package com.example.chat_gateway.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class AppConfig {

    @Bean
    public WebMvcConfigurer corsConfigurer(@Value("${cors.allowed-origin}") String origin) {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                configureCors(registry, origin);
            }
        };
    }

    private void configureCors(CorsRegistry registry, String origin) {
        registry.addMapping("/api/**")
                .allowedOrigins(origin)
                .allowedMethods("GET", "POST")
                .allowedHeaders("*")
                .exposedHeaders("*")
                .allowCredentials(true);
    }

    @Bean
    public WebClient openRouterClient(
            @Value("${app.openrouter.baseUrl}") String baseUrl,
            @Value("${app.openrouter.referer}") String referer,
            @Value("${app.openrouter.title}") String title,
            @Value("${app.openrouter.apiKey}") String apiKey) {
        return WebClient.builder()
                .baseUrl(baseUrl)
                .defaultHeaders(headers -> configureHeaders(headers, apiKey, referer, title))
                .build();
    }

    private void configureHeaders(HttpHeaders headers, String apiKey, String referer, String title) {
        headers.set(HttpHeaders.AUTHORIZATION, "Bearer " + apiKey);
        headers.set("HTTP-Referer", referer);
        headers.set("X-Title", title);
    }

    @Bean
    public RestTemplate restTemplate() {
        return new RestTemplate();
    }
}