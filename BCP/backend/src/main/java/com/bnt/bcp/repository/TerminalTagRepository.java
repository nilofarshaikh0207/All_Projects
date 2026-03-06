package com.bnt.bcp.repository;

import com.bnt.bcp.entity.TerminalTag;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.math.BigInteger;
import java.util.List;

@Repository
public interface TerminalTagRepository extends JpaRepository<TerminalTag, BigInteger> {

    List<TerminalTag> findAllByTerminalId(Integer id);
}
