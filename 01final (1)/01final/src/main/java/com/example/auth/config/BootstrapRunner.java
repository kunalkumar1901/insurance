package com.example.auth.config;

import com.example.auth.model.Role;
import com.example.auth.model.User;
import com.example.auth.repo.UserRepository;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.env.Environment;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class BootstrapRunner implements ApplicationRunner {
    private final UserRepository repo;
    private final PasswordEncoder encoder;
    private final Environment env;

    public BootstrapRunner(UserRepository repo, PasswordEncoder encoder, Environment env) {
        this.repo = repo; this.encoder = encoder; this.env = env;
    }

    @Override
    public void run(ApplicationArguments args) throws Exception {
        if (!repo.existsByRole(Role.ADMIN)) {
            String user = env.getProperty("ADMIN_USERNAME", "admin");
            String pass = env.getProperty("ADMIN_PASSWORD", "admin");
            User u = new User();
            u.setUsername(user);
            u.setPassword(encoder.encode(pass));
            u.setEmail("admin@example.com");
            u.setRole(Role.ADMIN);
            repo.save(u);
            System.out.println("Bootstrap: created admin user '" + user + "'");
        }
    }
}
