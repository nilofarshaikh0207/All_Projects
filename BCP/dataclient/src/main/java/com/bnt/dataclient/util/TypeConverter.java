package com.bnt.dataclient.util;

import org.springframework.context.annotation.Configuration;

@Configuration
public class TypeConverter {

    // Character → boolean (USED EVERYWHERE)
    public boolean toBoolean(Character value) {
        return value != null && (value == 'Y' || value == '1' || value == 'T');
    }

    // boolean → Character
    public Character fromBoolean(boolean value) {
        return value ? 'Y' : 'N';
    }

    // Character → short
    public short toShort(Character value) {
        if (value == null) return 0;
        return (short) Character.getNumericValue(value);
    }

    // short → Character
    public Character fromShort(short value) {
        return (char) ('0' + value);
    }

    // String → Double
    public Double toDouble(String value) {
        if (value == null || value.isBlank()) return null;
        return Double.valueOf(value);
    }

    // Double → String
    public String fromDouble(Double value) {
        return value != null ? value.toString() : null;
    }
}
