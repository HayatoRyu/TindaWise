package com.tindawise.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import lombok.*;

@Entity @Getter @Setter @NoArgsConstructor
public class Product {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  @Column(nullable = false) private String name;
  private String category;
  @Column(precision = 10, scale = 2) private BigDecimal cost;
  @Column(precision = 10, scale = 2) private BigDecimal price;
  private int stock;
  private int minStock;

  public Product(String name, String category, String cost, String price, int stock, int minStock) {
    this.name = name; this.category = category;
    this.cost = new BigDecimal(cost); this.price = new BigDecimal(price);
    this.stock = stock; this.minStock = minStock;
  }
}
