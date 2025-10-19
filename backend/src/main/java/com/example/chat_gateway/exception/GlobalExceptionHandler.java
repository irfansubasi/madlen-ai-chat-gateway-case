package com.example.chat_gateway.exception;

import com.example.chat_gateway.dto.ErrorResponse;
import com.example.chat_gateway.service.ErrorMappingService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import java.util.Map;

@ControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);
    private final ErrorMappingService errorMappingService;

    public GlobalExceptionHandler(ErrorMappingService errorMappingService) {
        this.errorMappingService = errorMappingService;
    }

    @ExceptionHandler(OpenRouterException.class)
    public ResponseEntity<ErrorResponse> handleOpenRouterException(OpenRouterException ex) {
        log.error("OpenRouter API error: {}", ex.getMessage(), ex);
        ErrorResponse errorResponse = ErrorResponse.of(
                ex.getStatusCode(),
                ex.getError(),
                ex.getMessage(),
                ex.getUserMessage(),
                ex.getDetails() != null ? Map.of("details", ex.getDetails()) : null);

        HttpStatus httpStatus = HttpStatus.valueOf(ex.getStatusCode());
        return ResponseEntity.status(httpStatus).body(errorResponse);
    }

    @ExceptionHandler(WebClientResponseException.class)
    public ResponseEntity<ErrorResponse> handleWebClientException(WebClientResponseException ex) {
        log.error("WebClient error: {}", ex.getMessage(), ex);
        int statusCode = ex.getStatusCode().value();
        String errorCode = errorMappingService.getErrorCode(statusCode);
        String userMessage = errorMappingService.getUserMessage(statusCode, ex.getMessage());

        ErrorResponse errorResponse = ErrorResponse.of(
                statusCode,
                errorCode,
                ex.getMessage(),
                userMessage);

        return ResponseEntity.status(statusCode).body(errorResponse);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGenericException(Exception ex) {
        log.error("Unexpected error: {}", ex.getMessage(), ex);
        ErrorResponse errorResponse = ErrorResponse.of(
                500,
                "INTERNAL_SERVER_ERROR",
                ex.getMessage(),
                "An unexpected error occurred. Please try again.");

        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
    }
}
