package com.bnt.bcp.repository;

import com.bnt.bcp.entity.Terminal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TerminalRepository extends JpaRepository<Terminal, Integer> {

    List<Terminal> findAllByDeletedNot(Character deleted);

}
