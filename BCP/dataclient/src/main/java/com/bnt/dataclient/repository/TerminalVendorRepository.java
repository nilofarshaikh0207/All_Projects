package com.bnt.dataclient.repository;

import com.bnt.dataclient.entity.TerminalVendor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TerminalVendorRepository extends JpaRepository<TerminalVendor, Integer> {
}
