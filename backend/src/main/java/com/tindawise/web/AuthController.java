package com.tindawise.web;

import com.tindawise.repo.UserRepository;
import com.tindawise.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
  public record LoginRequest(String role, String username, String password) {}
  public record LoginResponse(String token, String name, String role) {}

  private final UserRepository users;
  private final PasswordEncoder encoder;
  private final JwtService jwt;

  public AuthController(UserRepository users, PasswordEncoder encoder, JwtService jwt) {
    this.users = users; this.encoder = encoder; this.jwt = jwt;
  }

  @PostMapping("/login")
  public LoginResponse login(@RequestBody LoginRequest r) {
    var user = users.findByUsername(r.username() == null ? "" : r.username().trim())
        .filter(u -> r.password() != null && encoder.matches(r.password(), u.getPasswordHash()))
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Incorrect username or password."));
    if (!user.getRole().name().equalsIgnoreCase(r.role()))
      throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This account cannot log in as " + r.role() + ".");
    return new LoginResponse(jwt.create(user), user.getName(), user.getRole().name().toLowerCase());
  }
}
