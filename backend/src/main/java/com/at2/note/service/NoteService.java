package com.at2.note.service;

import com.at2.note.dto.NotePublishRequest;
import com.at2.note.dto.NotePublishResponse;
import com.at2.note.entity.Note;
import com.at2.note.repository.NoteRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class NoteService {

    private final NoteRepository noteRepository;
    private final HtmlSanitizeService htmlSanitizeService;
    private final ElasticsearchSyncService elasticsearchSyncService;

    @Transactional
    public NotePublishResponse publishNote(NotePublishRequest request) {
        if (request == null || request.getTitle() == null || request.getTitle().trim().isEmpty()) {
            log.warn("Received null request or empty title");
            return NotePublishResponse.builder()
                    .success(false)
                    .noteId(0L)
                    .message("笔记标题不能为空")
                    .sanitizedHtml("")
                    .build();
        }

        log.info("Publishing note, title: {}", request.getTitle());

        if (request.getJsonTree() == null || request.getJsonTree().isEmpty()) {
            return NotePublishResponse.builder()
                    .success(false)
                    .noteId(0L)
                    .message("笔记内容不能为空")
                    .sanitizedHtml("")
                    .build();
        }

        try {
            String sanitizedHtml = htmlSanitizeService.sanitizeJsonTree(request.getJsonTree());

            Map<String, Object> contentJson = new HashMap<>();
            contentJson.put("title", request.getTitle());
            contentJson.put("jsonTree", request.getJsonTree());
            contentJson.put("rawContent", request.getRawContent());

            Note note = Note.builder()
                    .title(request.getTitle())
                    .contentHtml(sanitizedHtml)
                    .contentJson(contentJson)
                    .status("PUBLISHED")
                    .build();

            note = noteRepository.save(note);
            log.info("Note saved successfully, noteId: {}", note.getId());

            elasticsearchSyncService.syncNoteToElasticsearch(note);

            return NotePublishResponse.builder()
                    .success(true)
                    .noteId(note.getId())
                    .message("发布成功")
                    .sanitizedHtml(sanitizedHtml)
                    .build();

        } catch (IllegalArgumentException e) {
            log.warn("Invalid note content: {}", e.getMessage());
            return NotePublishResponse.builder()
                    .success(false)
                    .noteId(0L)
                    .message(e.getMessage())
                    .sanitizedHtml("")
                    .build();
        } catch (Exception e) {
            log.error("Failed to publish note", e);
            return NotePublishResponse.builder()
                    .success(false)
                    .noteId(0L)
                    .message("发布失败：" + e.getMessage())
                    .sanitizedHtml("")
                    .build();
        }
    }

    public Note getNoteById(Long id) {
        return noteRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("笔记不存在，ID: " + id));
    }
}
