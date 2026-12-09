package com.tindawise;

import com.tindawise.model.*;
import com.tindawise.repo.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

// Runs at startup and only fills empty tables. Change these passwords before real use.
@Component
public class DataSeeder implements CommandLineRunner {
  private final UserRepository users;
  private final ProductRepository products;
  private final PasswordEncoder encoder;

  public DataSeeder(UserRepository users, ProductRepository products, PasswordEncoder encoder) {
    this.users = users; this.products = products; this.encoder = encoder;
  }

  @Override
  public void run(String... args) {
    if (users.count() == 0) {
      users.save(new User("Hayato Ryu", "owner", encoder.encode("owner123"), Role.OWNER));
      users.save(new User("Store Cashier", "cashier", encoder.encode("cashier123"), Role.CASHIER));
    }
    if (products.count() == 0) {
      // Cost prices are SAMPLE values: replace with your real costs.
      products.save(new Product("Bottled Water 500ml", "Beverages", "10", "15", 12, 10));
      products.save(new Product("Instant Noodles", "Food", "18", "25", 18, 10));
      products.save(new Product("Coke 12oz", "Beverages", "18", "25", 5, 10));
      products.save(new Product("Eggs (per pc)", "Food", "11", "15", 30, 10));
      products.save(new Product("Rice (1KG)", "Food", "50", "61", 25, 10));
    }
  }
}
