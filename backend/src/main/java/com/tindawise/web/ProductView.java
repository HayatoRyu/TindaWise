package com.tindawise.web;

import com.tindawise.model.Product;
import java.math.BigDecimal;

// Cost price is hidden from cashiers.
public record ProductView(Long id, String name, String category, BigDecimal cost, BigDecimal price, int stock, int minStock) {
  public static ProductView of(Product p, boolean owner) {
    return new ProductView(p.getId(), p.getName(), p.getCategory(), owner ? p.getCost() : null, p.getPrice(), p.getStock(), p.getMinStock());
  }
}
