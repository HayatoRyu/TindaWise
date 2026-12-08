package com.tindawise.repo;

import com.tindawise.model.Sale;
import java.time.Instant;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SaleRepository extends JpaRepository<Sale, Long> {
  List<Sale> findTop8ByOrderByCreatedAtDesc();
  List<Sale> findAllByOrderByCreatedAtDesc();
  List<Sale> findByCashierOrderByCreatedAtDesc(String cashier);
  List<Sale> findByCreatedAtGreaterThanEqualAndCreatedAtLessThan(Instant from, Instant to);
}
