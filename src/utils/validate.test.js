import { describe, expect, it } from "vitest";
import { validateAlert, validateLogin, validateSignup } from "./validate.js";

describe("validateLogin", () => {
  it("requires email and password", () => {
    const errors = validateLogin({ email: "   ", pass: "" });
    expect(errors.email).toBeTruthy();
    expect(errors.pass).toBeTruthy();
  });

  it("returns no errors when both fields are filled", () => {
    expect(validateLogin({ email: "demo@rise.com", pass: "demo1234" })).toEqual({});
  });
});

describe("validateSignup", () => {
  it("rejects bad email, short password and mismatched confirmation", () => {
    const errors = validateSignup({
      name: "Pari",
      email: "pari@localhost",
      pass: "short",
      confirm: "different",
    });

    expect(errors.email).toBe("Enter a valid email");
    expect(errors.pass).toBe("At least 8 characters");
    expect(errors.confirm).toBe("Passwords do not match");
  });

  it("returns no errors for a valid signup form", () => {
    const errors = validateSignup({
      name: "Pari Sharma",
      email: "pari@example.com",
      pass: "password123",
      confirm: "password123",
    });

    expect(errors).toEqual({});
  });
});

describe("validateAlert", () => {
  it("requires a positive price", () => {
    const errors = validateAlert({ direction: "above", price: "0" }, 100);
    expect(errors.price).toBeTruthy();
  });

  it("rejects an alert that would trigger immediately", () => {
    expect(validateAlert({ direction: "above", price: "90" }, 100).price).toBe(
      "This alert would fire straight away"
    );
    expect(validateAlert({ direction: "below", price: "110" }, 100).price).toBe(
      "This alert would fire straight away"
    );
  });

  it("accepts a valid target price", () => {
    expect(validateAlert({ direction: "above", price: "120" }, 100)).toEqual({});
    expect(validateAlert({ direction: "below", price: "80" }, 100)).toEqual({});
  });
});
