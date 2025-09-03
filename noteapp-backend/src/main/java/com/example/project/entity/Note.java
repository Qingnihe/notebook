package com.example.project.entity;
import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

@Data
@TableName("note")
public class Note {
  @TableId(type = IdType.AUTO)
  private Long id;
  private Long userId;
  private String title;
  private String content;
  private Integer isArchived;
  private Integer isDeleted;
}


