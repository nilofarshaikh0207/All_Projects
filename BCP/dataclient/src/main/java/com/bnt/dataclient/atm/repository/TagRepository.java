package com.bnt.dataclient.atm.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.bnt.dataclient.atm.entity.Tag;

public interface TagRepository extends JpaRepository<Tag, Integer> {
}
