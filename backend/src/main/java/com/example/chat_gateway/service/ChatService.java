package com.example.chat_gateway.service;

import com.example.chat_gateway.dto.ChatRequest;
import com.example.chat_gateway.exception.OpenRouterException;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.micrometer.observation.Observation;
import io.micrometer.observation.ObservationRegistry;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ChatService {

    private static final Logger logger = LoggerFactory.getLogger(ChatService.class);

    private final WebClient openRouter;
    private final ObservationRegistry observationRegistry;
    private final ErrorMappingService errorMappingService;

    public ChatService(
            @Qualifier("openRouterClient") WebClient openRouter,
            ObservationRegistry observationRegistry,
            ErrorMappingService errorMappingService) {
        this.openRouter = openRouter;
        this.observationRegistry = observationRegistry;
        this.errorMappingService = errorMappingService;
    }

    public Flux<String> streamChat(ChatRequest request) {
        return Observation.createNotStarted("chat.stream-request", observationRegistry)
                .observe(() -> processStreamingRequest(request));
    }

    private Flux<String> processStreamingRequest(ChatRequest request) {
        Observation buildObservation = Observation.start("chat.build-stream-request", observationRegistry);
        Map<String, Object> body = buildRequestBody(request);
        body.put("stream", true);
        buildObservation.stop();

        ObjectMapper mapper = new ObjectMapper();

        Observation streamObservation = Observation.start("chat.openrouter-stream", observationRegistry);
        return openRouter.post()
                .uri("/chat/completions")
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(body)
                .retrieve()
                .onStatus(status -> status.isError(), response -> {
                    return response.bodyToMono(String.class)
                            .flatMap(errorBody -> {
                                int statusCode = response.statusCode().value();
                                String errorCode = errorMappingService.getErrorCode(statusCode);
                                String userMessage = errorMappingService.getUserMessage(statusCode, errorBody);
                                return Mono
                                        .error(new OpenRouterException(statusCode, errorCode, errorBody, userMessage));
                            });
                })
                .bodyToFlux(String.class)
                .doFinally(signal -> streamObservation.stop())
                .map(chunk -> processStreamingChunk(chunk, mapper))
                .filter(chunk -> !chunk.isEmpty());
    }

    private String processStreamingChunk(String chunk, ObjectMapper mapper) {
        try {
            return parseAndExtractContent(chunk, mapper);
        } catch (JsonProcessingException e) {
            logger.warn("JSON parse error in streaming response: {}", e.getMessage());
            return "";
        } catch (Exception e) {
            logger.error("Unexpected error parsing streaming response: {}", e.getMessage(), e);
            return "";
        }
    }

    @SuppressWarnings("unchecked")
    private String parseAndExtractContent(String chunk, ObjectMapper mapper) throws JsonProcessingException {
        Map<String, Object> parsed = mapper.readValue(chunk, new TypeReference<Map<String, Object>>() {
        });
        List<Map<String, Object>> choices = (List<Map<String, Object>>) parsed.get("choices");

        if (choices != null && !choices.isEmpty()) {
            Map<String, Object> delta = (Map<String, Object>) choices.get(0).get("delta");
            String content = null;
            if (delta != null) {
                Object contentObj = delta.get("content");
                if (contentObj != null && !contentObj.toString().isEmpty()) {
                    content = contentObj.toString();
                }
            }

            if (content != null && !content.isEmpty()) {
                return mapper.writeValueAsString(Map.of("content", content)) + "\n\n";
            }
        }
        return "";
    }

    private Map<String, Object> buildRequestBody(ChatRequest req) {
        return new HashMap<>(Map.of(
                "model", req.model(),
                "messages", req.messages().stream().map(m -> {
                    if (m.images() != null && !m.images().isEmpty()) {
                        List<Map<String, Object>> content = new java.util.ArrayList<>();
                        content.add(Map.of("type", "text", "text", m.content()));

                        for (String imageBase64 : m.images()) {
                            content.add(Map.of(
                                    "type", "image_url",
                                    "image_url", Map.of("url", imageBase64)));
                        }

                        return Map.of(
                                "role", m.role(),
                                "content", content);
                    } else {
                        return Map.of(
                                "role", m.role(),
                                "content", m.content());
                    }
                }).toList(),
                "stream", false));
    }
}
