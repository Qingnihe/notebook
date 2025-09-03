package com.example.project.controller;
import com.example.project.common.Result;
import com.example.project.dto.form.NoteForm;
import com.example.project.dto.vo.NoteVO;
import com.example.project.service.NoteService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/notes")
@RequiredArgsConstructor
public class NoteController {
  private final NoteService noteService;

  @PostMapping
  public Result<NoteVO> create(@RequestHeader("Authorization") String authorization,
                               @Valid @RequestBody NoteForm form) {
    return Result.ok(noteService.create(authorization, form));
  }

  @GetMapping
  public Result<List<NoteVO>> list(@RequestHeader("Authorization") String authorization) {
    return Result.ok(noteService.list(authorization));
  }

  @GetMapping("/{id}")
  public Result<NoteVO> get(@RequestHeader("Authorization") String authorization,
                            @PathVariable Long id) {
    return Result.ok(noteService.get(authorization, id));
  }

  @PutMapping("/{id}")
  public Result<NoteVO> update(@RequestHeader("Authorization") String authorization,
                               @PathVariable Long id,
                               @Valid @RequestBody NoteForm form) {
    return Result.ok(noteService.update(authorization, id, form));
  }

  @DeleteMapping("/{id}")
  public Result<Void> delete(@RequestHeader("Authorization") String authorization,
                             @PathVariable Long id) {
    noteService.delete(authorization, id);
    return Result.ok();
  }
}


