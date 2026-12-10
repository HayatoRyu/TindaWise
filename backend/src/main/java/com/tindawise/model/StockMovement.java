package com.tindawise.model;

import jakarta.persistence.*;
import java.time.Instant;
import lombok.*;

@Entity @Getter @Setter @NoArgsConstructor
public class StockMovement {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  private Long productId;
  private String productName;   // copied so history survives if a product is renamed
  private String type;          // "Sale deduction" or "Manual adjustment"
  private int qty;              // negative = stock out, positive = stock in
  private String reason;
  private String createdBy;
  private Instant createdAt;

  public StockMovement(Long productId, String productName, String type, int qty, String reason, String createdBy) {
    this.productId = productId; this.productName = productName; this.type = type;
    this.qty = qty; this.reason = reason; this.createdBy = createdBy; this.createdAt = Instant.now();
  }
}
