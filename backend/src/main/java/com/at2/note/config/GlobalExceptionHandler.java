package com.at2.note.config;

import com.at2.note.dto.NotePublishResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.HashMap;
import java.util.Map;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<NotePublishResponse> handleValidationExceptions(
            MethodArgumentNotValidException ex
    ) {
        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getAllErrors().forEach(error -> {
            String fieldName = ((FieldError) error).getField();
            String errorMessage = error.getDefaultMessage();
            errors.put(fieldName, errorMessage);
        });

        String message = "参数校验失败: " + String.join(", ", errors.values());
        log.warn("Validation failed: {}", errors);

        return ResponseEntity.badRequest()
                .body(NotePublishResponse.builder()
                        .success(false)
                        .noteId(0L)
                        .message(message)
                        .sanitizedHtml("")
                        .build());
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<NotePublishResponse> handleIllegalArgumentException(
            IllegalArgumentException ex
    ) {
        log.warn("Illegal argument: {}", ex.getMessage());
        return ResponseEntity.badRequest()
                .body(NotePublishResponse.builder()
                        .success(false)
                        .noteId(0L)
                        .message(ex.getMessage())
                        .sanitizedHtml("")
                        .build());
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<NotePublishResponse> handleGenericException(Exception ex) {
        log.error("Unexpected error occurred", ex);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(NotePublishResponse.builder()
                        .success(false)
                        .noteId(0L)
                        .message("服务器内部错误，请稍后重试")
                        .sanitizedHtml("")
                        .build());
    }
}
