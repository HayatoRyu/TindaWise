package com.tindawise.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import lombok.*;

@Entity @Getter @Setter @NoArgsConstructor
public class Expense {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  private String description;
  private String category;
  private BigDecimal amount;
  private LocalDate expenseDate;
  private String createdBy;
}
