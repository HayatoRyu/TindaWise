package com.tindawise.model;

import jakarta.persistence.*;
import lombok.*;

@Entity @Table(name = "users") @Getter @Setter @NoArgsConstructor
public class User {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  private String name;
  @Column(unique = true, nullable = false) private String username;
  @Column(nullable = false) private String passwordHash;
  @Enumerated(EnumType.STRING) private Role role;

  public User(String name, String username, String passwordHash, Role role) {
    this.name = name; this.username = username; this.passwordHash = passwordHash; this.role = role;
  }
}
