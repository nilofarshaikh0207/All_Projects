package com.bnt.bcp.repository;

import com.bnt.bcp.entity.TerminalAddressDetail;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TerminalAddressDetailRepository extends JpaRepository<TerminalAddressDetail, Long> {

}
