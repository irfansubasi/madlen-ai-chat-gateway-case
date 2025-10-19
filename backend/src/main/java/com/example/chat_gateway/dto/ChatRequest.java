package com.example.chat_gateway.dto;

import java.util.List;

public record ChatRequest(String conversationId, String model, List<ChatMessage> messages) {}
