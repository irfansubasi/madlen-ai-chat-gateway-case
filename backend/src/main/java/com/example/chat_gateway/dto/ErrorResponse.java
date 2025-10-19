package com.example.chat_gateway.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.util.Map;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record ErrorResponse(
        int statusCode,
        String error,
        String message,
        String userMessage,
        Map<String, Object> details) {
    public static ErrorResponse of(int statusCode, String error, String message, String userMessage) {
        return new ErrorResponse(statusCode, error, message, userMessage, null);
    }

    public static ErrorResponse of(int statusCode, String error, String message, String userMessage,
            Map<String, Object> details) {
        return new ErrorResponse(statusCode, error, message, userMessage, details);
    }
}
