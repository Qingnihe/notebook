package com.example.project.service;
import com.example.project.dto.form.NoteForm;
import com.example.project.dto.vo.NoteVO;
import java.util.List;

public interface NoteService {
  NoteVO create(String bearerToken, NoteForm form);
  List<NoteVO> list(String bearerToken);
  NoteVO get(String bearerToken, Long id);
  NoteVO update(String bearerToken, Long id, NoteForm form);
  void delete(String bearerToken, Long id);
}


