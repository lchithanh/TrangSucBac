package com.example.TrangSucBac.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.TrangSucBac.exception.ResourceNotFoundException;
import com.example.TrangSucBac.model.User;
import com.example.TrangSucBac.repository.UserRepository;
import com.example.TrangSucBac.request.LoginRequest;
import com.example.TrangSucBac.request.RegisterRequest;
import com.example.TrangSucBac.response.AuthResponse;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    // Đăng ký
    public String register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email đã tồn tại!");
        }

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone());
        user.setAddress(request.getAddress());
        user.setRole(User.Role.USER); // FIX: dùng UPPERCASE enum

        userRepository.save(user);
        return "Đăng ký thành công!";
    }

    // Đăng nhập
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("Email không tồn tại!"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Sai mật khẩu!");
        }

        // FIX: truyền role vào token, dùng UPPERCASE
        String role = user.getRole().name().toUpperCase();
        String token = jwtService.generateToken(user.getEmail(), role);

        AuthResponse response = new AuthResponse();
        response.setId(user.getId());
        response.setToken(token);
        response.setName(user.getName());
        response.setEmail(user.getEmail());
        response.setRole(role);
        return response;
    }
}
