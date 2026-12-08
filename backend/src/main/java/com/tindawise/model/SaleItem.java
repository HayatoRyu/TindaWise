package com.tindawise.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.math.BigDecimal;
import lombok.*;

// Price and cost are copied here so old reports stay correct if a product's price changes later.
@Entity @Getter @Setter @NoArgsConstructor
public class SaleItem {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  @ManyToOne @JsonIgnore private Sale sale;
  private String name;
  private BigDecimal price;
  private BigDecimal cost;
  private int qty;

  public SaleItem(String name, BigDecimal price, BigDecimal cost, int qty) {
    this.name = name; this.price = price; this.cost = cost; this.qty = qty;
  }
}
