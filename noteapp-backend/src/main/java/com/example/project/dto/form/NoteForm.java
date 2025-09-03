package com.example.project.dto.form;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class NoteForm {
  @NotBlank
  private String title;
  private String content;
}


