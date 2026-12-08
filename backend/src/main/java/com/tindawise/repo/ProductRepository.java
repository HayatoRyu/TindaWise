package com.tindawise.repo;

import com.tindawise.model.Product;
import jakarta.persistence.LockModeType;
import java.util.Optional;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

public interface ProductRepository extends JpaRepository<Product, Long> {
  // Locks the row so two cashiers can't sell the last item at the same moment
  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("select p from Product p where p.id = :id")
  Optional<Product> findForUpdate(@Param("id") Long id);

  @Query("select count(p) from Product p where p.stock <= p.minStock")
  long countLowStock();
}
