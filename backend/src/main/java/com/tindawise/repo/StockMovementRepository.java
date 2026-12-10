package com.tindawise.repo;

import com.tindawise.model.StockMovement;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StockMovementRepository extends JpaRepository<StockMovement, Long> {
  List<StockMovement> findAllByOrderByCreatedAtDesc();
  boolean existsByProductId(Long productId);
}
