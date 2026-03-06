package com.example.toastMasters.repositories.custom;

import com.example.toastMasters.entity.Backouts;
import com.example.toastMasters.entity.Meeting;
import com.example.toastMasters.entity.Member;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class CustomBackoutsRepositoryImpl implements CustomBackoutsRepository {

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    public List<Backouts> findByMemberAndMeeting(Member member, Meeting meeting) {
        return entityManager.createQuery(
            "SELECT b FROM Backouts b WHERE b.member = :member AND b.meeting = :meeting", 
            Backouts.class)
            .setParameter("member", member)
            .setParameter("meeting", meeting)
            .getResultList();
    }

    @Override
    @Transactional
    public int deleteByMemberAndMeeting(Member member, Meeting meeting) {
        return entityManager.createQuery(
            "DELETE FROM Backouts b WHERE b.member = :member AND b.meeting = :meeting")
            .setParameter("member", member)
            .setParameter("meeting", meeting)
            .executeUpdate();
    }
}
