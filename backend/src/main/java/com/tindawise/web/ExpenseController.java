package com.tindawise.web;

import com.tindawise.model.Expense;
import com.tindawise.repo.ExpenseRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/expenses")
@PreAuthorize("hasRole('OWNER')")
public class ExpenseController {
  public record ExpenseRequest(String description, String category, BigDecimal amount, LocalDate expenseDate) {}

  private final ExpenseRepository expenses;
  public ExpenseController(ExpenseRepository expenses) { this.expenses = expenses; }

  @GetMapping
  public List<Expense> all() { return expenses.findAllByOrderByExpenseDateDescIdDesc(); }

  @PostMapping
  public Expense create(@RequestBody ExpenseRequest r, Authentication auth) {
    if (r.description() == null || r.description().isBlank()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Description is required.");
    if (r.amount() == null || r.amount().signum() <= 0) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Amount must be more than 0.");
    Expense e = new Expense();
    e.setDescription(r.description().trim());
    e.setCategory(r.category());
    e.setAmount(r.amount());
    e.setExpenseDate(r.expenseDate() == null ? LocalDate.now() : r.expenseDate());
    e.setCreatedBy(auth.getName());
    return expenses.save(e);
  }
}
