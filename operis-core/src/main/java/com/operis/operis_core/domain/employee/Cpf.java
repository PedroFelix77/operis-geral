package com.operis.operis_core.domain.employee;

import java.util.Objects;

/**
 * Value Object for a Brazilian CPF. Protects the invariant that an employee
 * can only exist with a structurally valid CPF (11 digits + check digits).
 * Stored internally as digits only; exposed formatted as 000.000.000-00.
 */
public final class Cpf {

    private final String value;

    public Cpf(String raw) {
        if (raw == null || raw.isBlank()) {
            throw new IllegalArgumentException("CPF is required");
        }
        String digits = raw.replaceAll("\\D", "");
        if (!isValid(digits)) {
            throw new IllegalArgumentException("Invalid CPF: " + raw);
        }
        this.value = digits;
    }

    public String unformatted() {
        return value;
    }

    public String formatted() {
        return value.substring(0, 3) + "." + value.substring(3, 6) + "."
                + value.substring(6, 9) + "-" + value.substring(9, 11);
    }

    private static boolean isValid(String cpf) {
        if (cpf.length() != 11) {
            return false;
        }
        if (cpf.chars().distinct().count() == 1) {
            return false;
        }
        int firstCheck = checkDigit(cpf, 9, 10);
        int secondCheck = checkDigit(cpf, 10, 11);
        return firstCheck == (cpf.charAt(9) - '0') && secondCheck == (cpf.charAt(10) - '0');
    }

    private static int checkDigit(String cpf, int length, int factorStart) {
        int sum = 0;
        int factor = factorStart;
        for (int i = 0; i < length; i++) {
            sum += (cpf.charAt(i) - '0') * factor;
            factor--;
        }
        int remainder = sum % 11;
        return (remainder < 2) ? 0 : 11 - remainder;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof Cpf other)) {
            return false;
        }
        return value.equals(other.value);
    }

    @Override
    public int hashCode() {
        return Objects.hash(value);
    }

    @Override
    public String toString() {
        return formatted();
    }
}
