package com.at2.note.repository;

import com.at2.note.entity.NoteEs;
import org.springframework.data.elasticsearch.repository.ElasticsearchRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NoteEsRepository extends ElasticsearchRepository<NoteEs, Long> {

    List<NoteEs> findByTitleOrContentContaining(String title, String content);
}
