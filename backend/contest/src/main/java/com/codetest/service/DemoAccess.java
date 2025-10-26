package com.codetest.service;

import com.codetest.entity.User;
import com.codetest.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class DemoAccess {
    private final boolean enabled;
    private final UserRepository users;
    private final HttpServletRequest request;

    public DemoAccess(@Value("${codetest.public-demo:false}") boolean enabled,
            UserRepository users, HttpServletRequest request) {
        this.enabled = enabled;
        this.users = users;
        this.request = request;
    }

    public synchronized Guest createGuest() {
        if (!enabled) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        if (users.count() >= 1000) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "The demo guest limit is reached");
        }
        User user = new User();
        user.setUsername("guest-" + UUID.randomUUID().toString().substring(0, 12));
        user.setGuestToken(UUID.randomUUID().toString());
        users.save(user);
        return new Guest(user.getId(), user.getUsername(), user.getGuestToken());
    }

    public void requireLocalMode() {
        if (enabled) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Please use a guest session in the public demo");
        }
    }

    public void requireOwner(User user) {
        if (enabled && (user.getGuestToken() == null ||
                !user.getGuestToken().equals(request.getHeader("X-CodeTest-Guest")))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "A valid guest session is required");
        }
    }

    public void requireOwner(long userId) {
        if (enabled) {
            requireOwner(users.findById(userId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND)));
        }
    }

    public record Guest(Long id, String username, String guestToken) {}
}
