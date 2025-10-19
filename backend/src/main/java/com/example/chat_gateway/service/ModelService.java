package com.example.chat_gateway.service;

import com.example.chat_gateway.dto.ModelInfo;
import com.example.chat_gateway.dto.ModelsResponse;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ModelService {

    public ModelsResponse getAvailableModels() {
        return new ModelsResponse(List.of(
                new ModelInfo("qwen/qwen3-235b-a22b:free", "Qwen 3 235B (Free)"),
                new ModelInfo("mistralai/mistral-nemo:free", "Mistral Nemo (free)"),
                new ModelInfo("mistralai/mistral-small-3.2-24b-instruct:free", "Mistral Small(Free)"),
                new ModelInfo("google/gemini-2.0-flash-exp:free", "Gemini 2.0 Flash (Free)"),
                new ModelInfo("google/gemma-3-27b-it:free", "Google Gemma 3 27b (Free)"),
                new ModelInfo("deepseek/deepseek-chat-v3-0324:free", "Deepseek 0324 (Free)")));
    }
}
