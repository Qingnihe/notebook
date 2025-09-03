package com.example.project.service.impl;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.example.project.common.ex.BusinessException;
import com.example.project.config.JwtUtil;
import com.example.project.dto.form.NoteForm;
import com.example.project.dto.vo.NoteVO;
import com.example.project.entity.Note;
import com.example.project.mapper.NoteMapper;
import com.example.project.service.NoteService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NoteServiceImpl implements NoteService {
  private final NoteMapper noteMapper;
  private final JwtUtil jwtUtil;

  private Long getUserIdFromBearer(String bearerToken) {
    if (bearerToken == null || !bearerToken.startsWith("Bearer ")) {
      throw new BusinessException("未登录或令牌无效");
    }
    var claims = jwtUtil.parseToken(bearerToken.substring(7));
    return Long.valueOf(claims.getSubject());
  }

  private NoteVO toVO(Note note) {
    NoteVO vo = new NoteVO();
    vo.setId(note.getId());
    vo.setTitle(note.getTitle());
    vo.setContent(note.getContent());
    vo.setIsArchived(note.getIsArchived());
    return vo;
  }

  @Override
  public NoteVO create(String bearerToken, NoteForm form) {
    Long userId = getUserIdFromBearer(bearerToken);
    Note note = new Note();
    note.setUserId(userId);
    note.setTitle(form.getTitle());
    note.setContent(form.getContent());
    note.setIsArchived(0);
    note.setIsDeleted(0);
    noteMapper.insert(note);
    return toVO(note);
  }

  @Override
  public List<NoteVO> list(String bearerToken) {
    Long userId = getUserIdFromBearer(bearerToken);
    List<Note> notes = noteMapper.selectList(new LambdaQueryWrapper<Note>()
      .eq(Note::getUserId, userId)
      .eq(Note::getIsDeleted, 0)
      .orderByDesc(Note::getId));
    return notes.stream().map(this::toVO).collect(Collectors.toList());
  }

  @Override
  public NoteVO get(String bearerToken, Long id) {
    Long userId = getUserIdFromBearer(bearerToken);
    Note note = noteMapper.selectById(id);
    if (note == null || !note.getUserId().equals(userId) || note.getIsDeleted() == 1) {
      throw new BusinessException("笔记不存在");
    }
    return toVO(note);
  }

  @Override
  public NoteVO update(String bearerToken, Long id, NoteForm form) {
    Long userId = getUserIdFromBearer(bearerToken);
    Note note = noteMapper.selectById(id);
    if (note == null || !note.getUserId().equals(userId) || note.getIsDeleted() == 1) {
      throw new BusinessException("笔记不存在");
    }
    note.setTitle(form.getTitle());
    note.setContent(form.getContent());
    noteMapper.updateById(note);
    return toVO(note);
  }

  @Override
  public void delete(String bearerToken, Long id) {
    Long userId = getUserIdFromBearer(bearerToken);
    Note note = noteMapper.selectById(id);
    if (note == null || !note.getUserId().equals(userId) || note.getIsDeleted() == 1) {
      throw new BusinessException("笔记不存在");
    }
    note.setIsDeleted(1);
    noteMapper.updateById(note);
  }
}


