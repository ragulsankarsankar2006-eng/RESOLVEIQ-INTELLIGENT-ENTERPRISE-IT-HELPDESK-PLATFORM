package com.resolveiq.backend.entity;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

/**
 * Persists {@link TicketCategory} using its canonical display name (e.g. "Hardware").
 */
@Converter(autoApply = true)
public class TicketCategoryConverter implements AttributeConverter<TicketCategory, String> {

    @Override
    public String convertToDatabaseColumn(TicketCategory attribute) {
        return attribute == null ? null : attribute.getDisplayName();
    }

    @Override
    public TicketCategory convertToEntityAttribute(String dbData) {
        return dbData == null ? null : TicketCategory.fromValue(dbData);
    }
}
