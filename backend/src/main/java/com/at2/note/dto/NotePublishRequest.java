package com.at2.note.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.Map;

@Data
public class NotePublishRequest {

    @NotBlank(message = "笔记标题不能为空")
    private String title;

    @NotNull(message = "JSON 树不能为空")
    @Valid
    private Map<String, Object> jsonTree;

    @NotNull(message = "原始内容不能为空")
    @Valid
    private Map<String, Object> rawContent;
}
