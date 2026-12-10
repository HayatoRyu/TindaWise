package com.tindawise.web;

import com.tindawise.model.Sale;
import com.tindawise.repo.*;
import java.math.BigDecimal;
import java.time.*;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {
  public record Summary(BigDecimal salesToday, BigDecimal profitToday, int transactionsToday,
                        long productCount, long lowStockCount, List<SaleView> recentSales) {}

  private static final ZoneId STORE_ZONE = ZoneId.of("Asia/Manila");
  private final SaleRepository sales;
  private final ProductRepository products;

  public DashboardController(SaleRepository sales, ProductRepository products) {
    this.sales = sales; this.products = products;
  }

  @GetMapping("/summary")
  public Summary summary(Authentication auth) {
    boolean owner = Auth.isOwner(auth);
    LocalDate today = LocalDate.now(STORE_ZONE);
    Instant from = today.atStartOfDay(STORE_ZONE).toInstant();
    Instant to = today.plusDays(1).atStartOfDay(STORE_ZONE).toInstant();
    List<Sale> todays = sales.findByCreatedAtGreaterThanEqualAndCreatedAtLessThan(from, to);

    BigDecimal total = todays.stream().map(Sale::getTotal).reduce(BigDecimal.ZERO, BigDecimal::add);
    BigDecimal profit = todays.stream().map(Sale::getProfit).reduce(BigDecimal.ZERO, BigDecimal::add);

    return new Summary(total, owner ? profit : null, todays.size(), products.count(), products.countLowStock(),
        sales.findTop8ByOrderByCreatedAtDesc().stream().map(s -> SaleView.of(s, owner)).toList());
  }
}
