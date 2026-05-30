package com.at2.note.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotePublishResponse {

    private boolean success;
    private Long noteId;
    private String message;
    private String sanitizedHtml;
}
