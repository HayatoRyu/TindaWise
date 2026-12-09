package com.tindawise.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;
import lombok.*;

@Entity @Getter @Setter @NoArgsConstructor
public class Sale {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  private BigDecimal total;
  private BigDecimal profit;
  private String cashier;
  private Instant createdAt;
  @OneToMany(mappedBy = "sale", cascade = CascadeType.ALL)
  private List<SaleItem> items = new ArrayList<>();

  public void addItem(SaleItem item) { item.setSale(this); items.add(item); }
}
