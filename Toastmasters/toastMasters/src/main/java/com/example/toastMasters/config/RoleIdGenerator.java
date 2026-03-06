package com.example.toastMasters.config;

import org.hibernate.engine.spi.SharedSessionContractImplementor;
import org.hibernate.id.IdentifierGenerator;

import java.io.Serializable;
import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.Statement;

public class RoleIdGenerator implements IdentifierGenerator {

    @Override
    public Serializable generate(SharedSessionContractImplementor session, Object object) {
        String prefix = "R";

        String query = "SELECT MAX(CAST(SUBSTRING(role_id, 2) AS UNSIGNED)) FROM roles";

        try (Connection connection = session.getJdbcConnectionAccess().obtainConnection();
             Statement stmt = connection.createStatement();
             ResultSet rs = stmt.executeQuery(query)) {

            int nextId = 1;
            if (rs.next()) {
                Object maxIdObj = rs.getObject(1);
                if (maxIdObj != null) {
                    nextId = ((Number) maxIdObj).intValue() + 1;
                }
            }

            String formattedId = String.format("%02d", nextId);
            return prefix + formattedId;

        } catch (Exception e) {
            throw new RuntimeException("Error generating Role ID", e);
        }
    }
}
