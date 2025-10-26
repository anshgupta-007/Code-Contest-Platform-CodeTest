package com.codetest.controller;

import com.codetest.constants.ApplicationConstants;
import com.codetest.dto.UserRequest;
import com.codetest.entity.User;
import com.codetest.repository.UserRepository;
import com.codetest.service.UserService;
import com.codetest.service.DemoAccess;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping(ApplicationConstants.USERS_PATH)
@RequiredArgsConstructor
@Slf4j
public class UserController {

    private final UserRepository userRepository;
    private final UserService userService;
    private final DemoAccess demo;

    @PostMapping("/guest")
    @ResponseStatus(HttpStatus.CREATED)
    public DemoAccess.Guest createGuest() {
        return demo.createGuest();
    }

    @GetMapping
    public ResponseEntity<List<User>> getAllUsers() {
        demo.requireLocalMode();
        log.info("Fetching all users");
        return ResponseEntity.ok(userRepository.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<User> getUser(@PathVariable Long id) {
        demo.requireOwner(id);
        return userRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@Valid @RequestBody UserRequest userRequest) {
        demo.requireLocalMode();
        log.info("Registering user: {}", userRequest.getUsername());
        
        try {
            User user = userService.registerUser(userRequest);
            return ResponseEntity.status(HttpStatus.CREATED).body(user);
        } catch (IllegalArgumentException e) {
            log.error("Registration failed: {}", e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    @GetMapping("/check/{username}")
    public ResponseEntity<?> checkUserExists(@PathVariable String username) {
        demo.requireLocalMode();
        log.info("Checking if user exists: {}", username);
        
        return userService.findByUsername(username)
                .<ResponseEntity<?>>map(user -> ResponseEntity.ok(user))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body("User not found. Please register first."));
    }
}