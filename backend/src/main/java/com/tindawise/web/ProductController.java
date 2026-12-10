package com.tindawise.web;

import com.tindawise.model.Product;
import com.tindawise.repo.ProductRepository;
import com.tindawise.repo.StockMovementRepository;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/products")
public class ProductController {
  public record ProductRequest(String name, String category, BigDecimal cost, BigDecimal price, Integer stock, Integer minStock) {}

  private final ProductRepository products;
  private final StockMovementRepository movements;

  public ProductController(ProductRepository products, StockMovementRepository movements) {
    this.products = products;
    this.movements = movements;
  }

  @GetMapping
  public List<ProductView> all(Authentication auth) {
    boolean owner = Auth.isOwner(auth);
    return products.findAll().stream().map(p -> ProductView.of(p, owner)).toList();
  }

  @PostMapping
  @PreAuthorize("hasRole('OWNER')")
  public ProductView create(@RequestBody ProductRequest r) {
    check(r);
    Product p = new Product();
    apply(p, r);
    p.setStock(r.stock() == null ? 0 : Math.max(0, r.stock()));
    return ProductView.of(products.save(p), true);
  }

  // Stock is NOT changed here. Use /api/inventory/adjust so every change is logged.
  @PutMapping("/{id}")
  @PreAuthorize("hasRole('OWNER')")
  public ProductView update(@PathVariable Long id, @RequestBody ProductRequest r) {
    check(r);
    Product p = products.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found."));
    apply(p, r);
    return ProductView.of(products.save(p), true);
  }

  @DeleteMapping("/{id}")
  @PreAuthorize("hasRole('OWNER')")
  public ResponseEntity<Void> delete(@PathVariable Long id) {
    if (!products.existsById(id)) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found.");
    }
    if (movements.existsByProductId(id)) {
      throw new ResponseStatusException(HttpStatus.CONFLICT,
          "This product has sales or stock history and can't be deleted.");
    }
    products.deleteById(id);
    return ResponseEntity.noContent().build();
  }

  private void check(ProductRequest r) {
    if (r.name() == null || r.name().isBlank()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Product name is required.");
    if (r.price() == null || r.price().signum() <= 0) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Selling price must be more than 0.");
    if (r.cost() == null || r.cost().signum() < 0) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cost price is required.");
  }

  private void apply(Product p, ProductRequest r) {
    p.setName(r.name().trim());
    p.setCategory(r.category());
    p.setCost(r.cost());
    p.setPrice(r.price());
    p.setMinStock(r.minStock() == null ? 10 : Math.max(0, r.minStock()));
  }
}