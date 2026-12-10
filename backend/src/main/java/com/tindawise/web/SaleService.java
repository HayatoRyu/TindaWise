package com.tindawise.web;

import com.tindawise.model.*;
import com.tindawise.repo.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class SaleService {
  public record Item(Long productId, int qty) {}
  public record Request(List<Item> items) {}

  private final ProductRepository products;
  private final SaleRepository sales;
  private final StockMovementRepository movements;

  public SaleService(ProductRepository products, SaleRepository sales, StockMovementRepository movements) {
    this.products = products; this.sales = sales; this.movements = movements;
  }

  // One transaction: if anything fails, nothing is saved and no stock is deducted.
  @Transactional
  public Sale record(Request req, String cashier) {
    if (req == null || req.items() == null || req.items().isEmpty())
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The order is empty.");

    Sale sale = new Sale();
    BigDecimal total = BigDecimal.ZERO, profit = BigDecimal.ZERO;

    for (Item line : req.items()) {
      if (line.qty() <= 0) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Quantity must be at least 1.");
      Product p = products.findForUpdate(line.productId())
          .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found."));
      if (line.qty() > p.getStock())
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, p.getName() + " has only " + p.getStock() + " left.");

      p.setStock(p.getStock() - line.qty());
      BigDecimal qty = BigDecimal.valueOf(line.qty());
      total = total.add(p.getPrice().multiply(qty));   // price always comes from the database
      profit = profit.add(p.getPrice().subtract(p.getCost()).multiply(qty));
      sale.addItem(new SaleItem(p.getId(),p.getName(), p.getPrice(), p.getCost(), line.qty()));
      movements.save(new StockMovement(p.getId(), p.getName(), "Sale deduction", -line.qty(), "Sale", cashier));
    }
    sale.setTotal(total); sale.setProfit(profit);
    sale.setCashier(cashier); sale.setCreatedAt(Instant.now());
    return sales.save(sale);
  }
}
