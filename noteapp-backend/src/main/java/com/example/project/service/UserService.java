package com.example.project.service;

import com.example.project.dto.form.UserLoginForm;
import com.example.project.dto.vo.UserLoginVO;
import com.example.project.dto.form.UserCreateForm;
import com.example.project.dto.vo.UserVO;

public interface UserService {
    UserLoginVO login(UserLoginForm form);
    UserVO register(UserCreateForm form);
    UserVO current(String bearerToken);

}
