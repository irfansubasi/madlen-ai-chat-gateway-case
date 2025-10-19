package com.example.chat_gateway.controller;

import com.example.chat_gateway.dto.ModelsResponse;
import com.example.chat_gateway.service.ModelService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@RestController
public class ModelsController {

    private static final Logger log = LoggerFactory.getLogger(ModelsController.class);
    private final ModelService modelService;

    public ModelsController(ModelService modelService) {
        this.modelService = modelService;
    }

    @GetMapping("/api/models")
    public ModelsResponse getModels() {
        try {
            return modelService.getAvailableModels();
        } catch (Exception e) {
            log.error("Error fetching models: {}", e.getMessage(), e);
            throw e;
        }
    }
}
