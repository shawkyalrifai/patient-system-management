package com.patient.management.service.controller;

import com.patient.management.service.Auth.AuthRequest;
import com.patient.management.service.Auth.AuthResponse;
import com.patient.management.service.Auth.MyUserDetailsService;
import com.patient.management.service.entity.User;
import com.patient.management.service.enums.Role;
import com.patient.management.service.jwt.JwtUtil;
import com.patient.management.service.repository.UserRepository;
import com.patient.management.service.service.TokenService;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;


@RestController
@RequestMapping("/api/auth")
@AllArgsConstructor
public class AuthController {
    private final AuthenticationManager authManager;
    private final MyUserDetailsService userDetailsService;
    private final JwtUtil jwtUtil;
    private final TokenService sessionService;

    private final PasswordEncoder passwordEncoder;
    private final UserRepository userRepository;


    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody AuthRequest request) {
        authManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.username, request.password));

        UserDetails userDetails = userDetailsService.loadUserByUsername(request.username);
        String token = jwtUtil.generateToken(userDetails);

        return ResponseEntity.ok(new AuthResponse(token));
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) {

        if (userRepository.existsByUsername(user.getUsername())) {
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body("Username '" + user.getUsername() + "' is already in use.");
        }
        if (user.getRole() == null) {
            user.setRole(Role.USER);
        }
        user.setPassword(passwordEncoder.encode(user.getPassword()));

        User savedUser = userRepository.save(user);

        savedUser.setPassword(null);
        return new ResponseEntity<>(savedUser, HttpStatus.CREATED);
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(@RequestBody AuthResponse response, @RequestBody AuthRequest request) {
        sessionService.removeToken(request.username, response.getToken());
        return ResponseEntity.ok("Logged out successfully");
    }
}
