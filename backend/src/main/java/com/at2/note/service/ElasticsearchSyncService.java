package com.at2.note.service;

import com.at2.note.entity.Note;
import com.at2.note.entity.NoteEs;
import com.at2.note.repository.NoteEsRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class ElasticsearchSyncService {

    private final NoteEsRepository noteEsRepository;
    private final HtmlSanitizeService htmlSanitizeService;

    @Async
    public void syncNoteToElasticsearch(Note note) {
        if (note == null || note.getId() == null) {
            log.warn("Cannot sync null note or note without ID to Elasticsearch");
            return;
        }
        try {
            String contentHtml = note.getContentHtml();
            String plainContent = (contentHtml != null && !contentHtml.isEmpty())
                    ? htmlSanitizeService.extractPlainText(contentHtml)
                    : "";

            NoteEs noteEs = NoteEs.builder()
                    .id(note.getId())
                    .title(note.getTitle() != null ? note.getTitle() : "")
                    .content(plainContent)
                    .createdAt(note.getCreatedAt())
                    .build();

            noteEsRepository.save(noteEs);
            log.info("Successfully synced note to Elasticsearch, noteId: {}", note.getId());
        } catch (Exception e) {
            log.error("Failed to sync note to Elasticsearch, noteId: {}", note.getId(), e);
        }
    }

    @Async
    public void deleteNoteFromElasticsearch(Long noteId) {
        try {
            noteEsRepository.deleteById(noteId);
            log.info("Successfully deleted note from Elasticsearch, noteId: {}", noteId);
        } catch (Exception e) {
            log.error("Failed to delete note from Elasticsearch, noteId: {}", noteId, e);
        }
    }
}
