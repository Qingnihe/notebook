package com.example.project.controller;

import com.example.project.common.Result;
import com.example.project.dto.form.UserLoginForm;
import com.example.project.dto.vo.UserLoginVO;
import com.example.project.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import com.example.project.dto.form.UserCreateForm;
import com.example.project.dto.vo.UserVO;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {
    private final UserService userService;

    /** 用户登录 */
    @PostMapping("/login")
    public Result<UserLoginVO> login(@Valid @RequestBody UserLoginForm form) {
        return Result.ok(userService.login(form));
    }

    /** 用户注册 */
    @PostMapping("/register")
    public Result<UserVO> register(@Valid @RequestBody UserCreateForm form) {
        return Result.ok(userService.register(form));
    }

    /** 当前用户 */
    @GetMapping("/me")
    public Result<UserVO> me(@RequestHeader(value = "Authorization", required = false) String authorization) {
        return Result.ok(userService.current(authorization));
    }

}