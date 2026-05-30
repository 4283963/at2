package com.at2.note.repository;

import com.at2.note.entity.Note;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NoteRepository extends JpaRepository<Note, Long> {

    List<Note> findByStatusOrderByCreatedAtDesc(String status);

    List<Note> findByTitleContainingIgnoreCaseOrderByCreatedAtDesc(String title);
}
