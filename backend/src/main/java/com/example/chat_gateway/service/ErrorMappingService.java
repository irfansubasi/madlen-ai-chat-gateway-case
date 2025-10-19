package com.example.chat_gateway.service;

import org.springframework.stereotype.Service;

@Service
public class ErrorMappingService {

    private static final int BAD_REQUEST = 400;
    private static final int UNAUTHORIZED = 401;
    private static final int PAYMENT_REQUIRED = 402;
    private static final int FORBIDDEN = 403;
    private static final int REQUEST_TIMEOUT = 408;
    private static final int TOO_MANY_REQUESTS = 429;
    private static final int BAD_GATEWAY = 502;
    private static final int SERVICE_UNAVAILABLE = 503;

    public String getUserMessage(int statusCode, String originalMessage) {
        return switch (statusCode) {
            case BAD_REQUEST -> "Invalid request. Please check your input and try again.";
            case UNAUTHORIZED -> "Invalid API key. Please check your API key and try again.";
            case PAYMENT_REQUIRED -> "Insufficient credits. Please check your account and add credits.";
            case FORBIDDEN -> "Content blocked by moderation. Please try a different message.";
            case REQUEST_TIMEOUT -> "Request timeout. Please try again.";
            case TOO_MANY_REQUESTS -> "Too many requests. Please wait a moment and try again.";
            case BAD_GATEWAY -> "Model temporarily unavailable. Please try again later.";
            case SERVICE_UNAVAILABLE -> "Service temporarily unavailable. Please try again later.";
            default -> "An unexpected error occurred. Please try again.";
        };
    }

    public String getErrorCode(int statusCode) {
        return switch (statusCode) {
            case BAD_REQUEST -> "BAD_REQUEST";
            case UNAUTHORIZED -> "UNAUTHORIZED";
            case PAYMENT_REQUIRED -> "PAYMENT_REQUIRED";
            case FORBIDDEN -> "FORBIDDEN";
            case REQUEST_TIMEOUT -> "REQUEST_TIMEOUT";
            case TOO_MANY_REQUESTS -> "TOO_MANY_REQUESTS";
            case BAD_GATEWAY -> "BAD_GATEWAY";
            case SERVICE_UNAVAILABLE -> "SERVICE_UNAVAILABLE";
            default -> "INTERNAL_SERVER_ERROR";
        };
    }

}
