package com.patient.management.service.config;

import com.patient.management.service.Auth.MyUserDetailsService;
import com.patient.management.service.jwt.JwtFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity; // <-- Added this
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
// Enable @PreAuthorize annotations on your service/controller methods
@EnableMethodSecurity(prePostEnabled = true)
public class SecurityConfig {

    private final JwtFilter jwtFilter;
    private final MyUserDetailsService userDetailsService;

    public SecurityConfig(JwtFilter jwtFilter, MyUserDetailsService userDetailsService) {
        this.jwtFilter = jwtFilter;
        this.userDetailsService = userDetailsService;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {

        http
                // Disable CSRF for stateless REST API
                .csrf(csrf -> csrf.disable())

                // Configure CORS using standard Spring @Bean configuration (if necessary)
                // The explicit .cors() is usually sufficient if a CorsConfigurationSource bean is present
                .cors(cors -> {})

                .authorizeHttpRequests(auth -> auth
                        // 1. Authentication endpoint is public
                        .requestMatchers("/api/auth/**").permitAll()

                        // 2. Patient/Appointment READ access (USER and ADMIN)
                        // Note: Using GET and the specific paths for read-only access
                        .requestMatchers("/api/patients", "/api/patients/*", "/api/patients/*/appointments").hasAnyRole("ADMIN", "USER")

                        // 3. All other requests (e.g., POST, PUT, DELETE for CRUD) require ADMIN
                        .requestMatchers("/api/patients/**", "/api/appointments/**").hasRole("ADMIN")

                        // 4. Any other request must be authenticated
                        .anyRequest().authenticated()
                )

                .sessionManagement(session -> session
                        // Set session management to stateless (no session cookies)
                        .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
                )

                // Add the JWT filter before Spring's default authentication filter
                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration authenticationConfiguration) throws Exception {
        // Modern approach to expose AuthenticationManager as a bean
        return authenticationConfiguration.getAuthenticationManager();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}