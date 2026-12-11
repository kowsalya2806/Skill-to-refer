package com.skill2refer.repository;

import com.skill2refer.entity.AccountStatus;
import com.skill2refer.entity.RoleName;
import com.skill2refer.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    List<User> findByRole_NameOrderByCreatedAtDesc(RoleName roleName);
    long countByRole_Name(RoleName roleName);
    long countByRole_NameAndStatus(RoleName roleName, AccountStatus status);
    List<User> findAllByOrderByCreatedAtDesc();
}
