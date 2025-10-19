package com.example.chat_gateway.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@RestController
public class TracingProxyController {

    private static final Logger log = LoggerFactory.getLogger(TracingProxyController.class);

    @Autowired
    private RestTemplate restTemplate;

    @Value("${jaeger.endpoint:http://localhost:4318/v1/traces}")
    private String jaegerEndpoint;

    @PostMapping(value = "/api/traces", consumes = "application/json")
    public void proxyTraces(@RequestBody String body) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<String> request = new HttpEntity<>(body, headers);
            restTemplate.postForEntity(jaegerEndpoint, request, String.class);

            log.debug("Successfully proxied traces to Jaeger");
        } catch (Exception e) {
            log.error("Error proxying traces to Jaeger: {}", e.getMessage(), e);
            throw e;
        }
    }
}