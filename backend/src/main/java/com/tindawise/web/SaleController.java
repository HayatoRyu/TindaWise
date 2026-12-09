package com.tindawise.web;

import com.tindawise.repo.SaleRepository;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/sales")
public class SaleController {
  private final SaleService service;
  private final SaleRepository sales;

  public SaleController(SaleService service, SaleRepository sales) { this.service = service; this.sales = sales; }

  // Owner sees every sale. A cashier sees only their own.
  @GetMapping
  public List<SaleView> all(Authentication auth) {
    boolean owner = Auth.isOwner(auth);
    var list = owner ? sales.findAllByOrderByCreatedAtDesc() : sales.findByCashierOrderByCreatedAtDesc(auth.getName());
    return list.stream().map(s -> SaleView.of(s, owner)).toList();
  }

  @PostMapping
  public SaleView create(@RequestBody SaleService.Request req, Authentication auth) {
    return SaleView.of(service.record(req, auth.getName()), Auth.isOwner(auth));
  }
}
