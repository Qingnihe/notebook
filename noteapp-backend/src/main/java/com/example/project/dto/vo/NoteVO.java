package com.example.project.dto.vo;
import lombok.Data;

@Data
public class NoteVO {
  private Long id;
  private String title;
  private String content;
  private Integer isArchived;
}


