package com.example.chat_gateway.dto;

import java.util.List;

public record ChatMessage(String role, String content, List<String> images) {
}
