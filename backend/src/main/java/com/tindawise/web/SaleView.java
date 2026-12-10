package com.tindawise.web;

import com.tindawise.model.Sale;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

// What the browser receives. Profit is null for cashiers.
public record SaleView(Long id, BigDecimal total, BigDecimal profit, String cashier, Instant createdAt, List<ItemView> items) {
  public record ItemView(Long productId, String name, BigDecimal price, int qty) {}

  public static SaleView of(Sale s, boolean owner) {
    return new SaleView(s.getId(), s.getTotal(), owner ? s.getProfit() : null, s.getCashier(), s.getCreatedAt(),
        s.getItems().stream().map(i -> new ItemView(i.getProductId(),i.getName(), i.getPrice(), i.getQty())).toList());
  }
}
