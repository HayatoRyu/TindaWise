package com.tindawise.web;

import com.tindawise.model.*;
import com.tindawise.repo.*;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reports")
@PreAuthorize("hasRole('OWNER')")
public class ReportController {
  public record BestSeller(String name, long unitsSold) {}
  public record Report(LocalDate from, LocalDate to, int transactions, BigDecimal sales, BigDecimal costOfGoods,
                       BigDecimal grossProfit, BigDecimal expenses, BigDecimal estimatedProfit, List<BestSeller> bestSelling) {}

  private static final ZoneId ZONE = ZoneId.of("Asia/Manila");
  private final SaleRepository sales;
  private final ExpenseRepository expenses;

  public ReportController(SaleRepository sales, ExpenseRepository expenses) { this.sales = sales; this.expenses = expenses; }

  // /api/reports/summary?from=2026-12-01&to=2026-12-07  (defaults to the last 7 days)
  @GetMapping("/summary")
  public Report summary(@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
    LocalDate end = to != null ? to : LocalDate.now(ZONE);
    LocalDate start = from != null ? from : end.minusDays(6);
    List<Sale> list = sales.findByCreatedAtGreaterThanEqualAndCreatedAtLessThan(
        start.atStartOfDay(ZONE).toInstant(), end.plusDays(1).atStartOfDay(ZONE).toInstant());

    BigDecimal total = list.stream().map(Sale::getTotal).reduce(BigDecimal.ZERO, BigDecimal::add);
    BigDecimal gross = list.stream().map(Sale::getProfit).reduce(BigDecimal.ZERO, BigDecimal::add);
    BigDecimal spent = expenses.findByExpenseDateBetween(start, end).stream().map(Expense::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);

    Map<String, Long> units = new HashMap<>();
    list.forEach(s -> s.getItems().forEach(i -> units.merge(i.getName(), (long) i.getQty(), Long::sum)));
    List<BestSeller> best = units.entrySet().stream()
        .sorted(Map.Entry.<String, Long>comparingByValue().reversed()).limit(5)
        .map(e -> new BestSeller(e.getKey(), e.getValue())).toList();

    return new Report(start, end, list.size(), total, total.subtract(gross), gross, spent, gross.subtract(spent), best);
  }
}
