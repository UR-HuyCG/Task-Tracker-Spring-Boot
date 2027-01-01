package com.tasktracker;

import java.net.URI;
import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/tasks")
class TaskController {
    private final TaskRepository tasks;

    TaskController(TaskRepository tasks) {
        this.tasks = tasks;
    }

    @GetMapping
    List<Task> list() {
        return tasks.findAll();
    }

    @GetMapping("/{id}")
    Task get(@PathVariable long id) {
        return tasks.find(id);
    }

    @PostMapping
    ResponseEntity<Task> create(@Valid @RequestBody TaskInput input) {
        Task task = tasks.create(input);
        return ResponseEntity.created(URI.create("/api/tasks/" + task.id())).body(task);
    }

    @PutMapping("/{id}")
    Task update(@PathVariable long id, @Valid @RequestBody TaskInput input) {
        return tasks.update(id, input);
    }

    record StatusChange(@NotNull(message = "Vui lòng chọn trạng thái.") Task.Status status) {}

    @PatchMapping("/{id}/status")
    Task changeStatus(@PathVariable long id, @Valid @RequestBody StatusChange change) {
        return tasks.changeStatus(id, change.status());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable long id) {
        tasks.delete(id);
    }
}
