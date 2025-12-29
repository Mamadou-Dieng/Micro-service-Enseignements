package com.uasz.notifications.service;

import com.uasz.notifications.model.Notification;
import com.uasz.notifications.repository.NotificationRepository;
import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class MainService {
    
    private final NotificationRepository notificationRepository;
    
    // CRUD methods for all entities will be added here
}
