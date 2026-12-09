package com.tindawise.repo;

import com.tindawise.model.Expense;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {
  List<Expense> findAllByOrderByExpenseDateDescIdDesc();
  List<Expense> findByExpenseDateBetween(LocalDate from, LocalDate to);
}
