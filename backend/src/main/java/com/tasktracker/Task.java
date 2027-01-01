package com.tasktracker;

import java.time.LocalDate;

public record Task(long id, String title, String description, Status status,
                   Priority priority, LocalDate dueDate, String category) {
    public enum Status { TODO, IN_PROGRESS, DONE }
    public enum Priority { LOW, MEDIUM, HIGH }
}
