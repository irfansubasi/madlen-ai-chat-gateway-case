package com.example.chat_gateway.controller;

import com.example.chat_gateway.dto.ChatRequest;
import com.example.chat_gateway.service.ChatService;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Flux;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@RestController
public class ChatController {

    private static final Logger log = LoggerFactory.getLogger(ChatController.class);
    private final ChatService chatService;

    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    @PostMapping(value = "/api/chat/stream", consumes = "application/json", produces = "text/event-stream")
    public Flux<String> chatStream(@RequestBody ChatRequest req) {
        return chatService.streamChat(req)
                .onErrorResume(throwable -> {
                    log.error("Chat stream error: {}", throwable.getMessage(), throwable);
                    if (throwable instanceof com.example.chat_gateway.exception.OpenRouterException) {
                        com.example.chat_gateway.exception.OpenRouterException ex = (com.example.chat_gateway.exception.OpenRouterException) throwable;
                        return Flux.just("{\"error\":\"" + ex.getUserMessage() + "\",\"statusCode\":"
                                + ex.getStatusCode() + "}\n\n");
                    }
                    return Flux.just("{\"error\":\"An unexpected error occurred\",\"statusCode\":500}\n\n");
                });
    }
}