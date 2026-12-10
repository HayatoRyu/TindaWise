package com.tindawise.web;

import com.tindawise.model.*;
import com.tindawise.repo.*;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/inventory")
public class InventoryController {
  public record AdjustRequest(Long productId, int qty, String reason) {}

  private final ProductRepository products;
  private final StockMovementRepository movements;

  public InventoryController(ProductRepository products, StockMovementRepository movements) {
    this.products = products; this.movements = movements;
  }

  @GetMapping("/movements")
  public List<StockMovement> history() { return movements.findAllByOrderByCreatedAtDesc(); }

  // qty is positive to add stock and negative to remove it
  @PostMapping("/adjust")
  @PreAuthorize("hasRole('OWNER')")
  @Transactional
  public ProductView adjust(@RequestBody AdjustRequest r, Authentication auth) {
    if (r.qty() == 0) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Quantity cannot be 0.");
    if (r.reason() == null || r.reason().isBlank()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please give a reason.");
    Product p = products.findForUpdate(r.productId()).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found."));
    if (p.getStock() + r.qty() < 0) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Stock cannot go below 0.");
    p.setStock(p.getStock() + r.qty());
    movements.save(new StockMovement(p.getId(), p.getName(), "Manual adjustment", r.qty(), r.reason().trim(), auth.getName()));
    return ProductView.of(p, true);
  }
}
