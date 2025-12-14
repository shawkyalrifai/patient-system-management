package com.patient.management.service.service;

import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class TokenService {
    private final Map<String, List<String>> userSessions = new ConcurrentHashMap<>();

    public void removeToken(String username, String token) {
        userSessions.getOrDefault(username, new ArrayList<>()).remove(token);
    }
}
