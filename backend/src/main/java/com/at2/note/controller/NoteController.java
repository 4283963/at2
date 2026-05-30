package com.at2.note.controller;

import com.at2.note.dto.NotePublishRequest;
import com.at2.note.dto.NotePublishResponse;
import com.at2.note.entity.Note;
import com.at2.note.service.NoteService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/api/note")
@RequiredArgsConstructor
public class NoteController {

    private final NoteService noteService;

    @PostMapping("/publish")
    public ResponseEntity<NotePublishResponse> publishNote(
            @Valid @RequestBody NotePublishRequest request
    ) {
        log.info("Received publish request, title: {}", request.getTitle());

        NotePublishResponse response = noteService.publishNote(request);

        if (response.isSuccess()) {
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.badRequest().body(response);
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<Note> getNoteById(@PathVariable Long id) {
        try {
            Note note = noteService.getNoteById(id);
            return ResponseEntity.ok(note);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }
}
