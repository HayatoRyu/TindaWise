package com.tindawise.web;

import org.springframework.security.core.Authentication;

public final class Auth {
  private Auth() {}
  public static boolean isOwner(Authentication a) {
    return a.getAuthorities().stream().anyMatch(x -> x.getAuthority().equals("ROLE_OWNER"));
  }
}
