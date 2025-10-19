package com.example.chat_gateway.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;
import java.util.Map;

@ResponseStatus(HttpStatus.INTERNAL_SERVER_ERROR)
public class OpenRouterException extends RuntimeException {
    private final int statusCode;
    private final String error;
    private final String userMessage;
    private final Map<String, Object> details;

    public OpenRouterException(int statusCode, String error, String message, String userMessage,
            Map<String, Object> details) {
        super(message);
        this.statusCode = statusCode;
        this.error = error;
        this.userMessage = userMessage;
        this.details = details;
    }

    public OpenRouterException(int statusCode, String error, String message, String userMessage) {
        this(statusCode, error, message, userMessage, null);
    }

    public int getStatusCode() {
        return statusCode;
    }

    public String getError() {
        return error;
    }

    public String getUserMessage() {
        return userMessage;
    }

    public Map<String, Object> getDetails() {
        return details;
    }
}
