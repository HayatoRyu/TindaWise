package com.tindawise.web;

import com.tindawise.model.*;
import com.tindawise.repo.UserRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/users")
@PreAuthorize("hasRole('OWNER')")
public class UserController {
  public record UserView(Long id, String name, String username, String role) {}
  public record NewUser(String name, String username, String password, String role) {}

  private final UserRepository users;
  private final PasswordEncoder encoder;

  public UserController(UserRepository users, PasswordEncoder encoder) { this.users = users; this.encoder = encoder; }

  private static UserView view(User u) { return new UserView(u.getId(), u.getName(), u.getUsername(), u.getRole().name().toLowerCase()); }

  @GetMapping
  public List<UserView> all() { return users.findAll().stream().map(UserController::view).toList(); }

  @PostMapping
  public UserView create(@RequestBody NewUser r) {
    if (r.name() == null || r.name().isBlank() || r.username() == null || r.username().isBlank())
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Name and username are required.");
    if (r.password() == null || r.password().length() < 6)
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password must be at least 6 characters.");
    if (users.findByUsername(r.username().trim()).isPresent())
      throw new ResponseStatusException(HttpStatus.CONFLICT, "That username is already taken.");
    Role role;
    try { role = Role.valueOf(r.role().toUpperCase()); }
    catch (Exception e) { throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Role must be owner or cashier."); }
    return view(users.save(new User(r.name().trim(), r.username().trim(), encoder.encode(r.password()), role)));
  }
}
