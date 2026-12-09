package com.tindawise.web;

import com.tindawise.repo.UserRepository;
import com.tindawise.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import com.tindawise.model.Role;
import com.tindawise.model.User;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
  public record LoginRequest(String role, String username, String password) {}
  public record LoginResponse(String token, String name, String role) {}
  public record RegisterRequest(String role, String name, String username, String password) {}
  public record RegisterResponse(String message) {}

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

  @PostMapping("/register")
public RegisterResponse register(@RequestBody RegisterRequest r) {
  String username = r.username() == null ? "" : r.username().trim();
  String name = r.name() == null ? "" : r.name().trim();

  if (username.isEmpty() || name.isEmpty() || r.password() == null || r.password().length() < 6)
    throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
        "Name, username and a password of at least 6 characters are required.");

  if (users.findByUsername(username).isPresent())
    throw new ResponseStatusException(HttpStatus.CONFLICT, "Username is already taken.");

  Role role;
  try {
    role = Role.valueOf(r.role().trim().toUpperCase());
  } catch (Exception e) {
    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Role must be owner or cashier.");
  }

  User u = new User();
  u.setName(name);
  u.setUsername(username);
  u.setPasswordHash(encoder.encode(r.password()));
  u.setRole(role);
  users.save(u);

  return new RegisterResponse("Registered");
}

}
