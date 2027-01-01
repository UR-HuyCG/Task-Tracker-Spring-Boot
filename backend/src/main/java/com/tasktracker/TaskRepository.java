package com.tasktracker;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Repository
class TaskRepository {
    private final JdbcClient db;

    TaskRepository(JdbcClient db) {
        this.db = db;
    }

    List<Task> findAll() {
        return db.sql("SELECT * FROM tasks ORDER BY id DESC").query(Task.class).list();
    }

    Task find(long id) {
        return db.sql("SELECT * FROM tasks WHERE id = ?").param(id)
                .query(Task.class).optional().orElseThrow(TaskRepository::notFound);
    }

    @Transactional
    public Task create(TaskInput input) {
        var key = new GeneratedKeyHolder();
        bind("""
                INSERT INTO tasks (title, description, status, priority, due_date, category)
                VALUES (:title, :description, :status, :priority, :dueDate, :category)
                """, input).update(key, "id");
        return find(key.getKey().longValue());
    }

    @Transactional
    public Task update(long id, TaskInput input) {
        int rows = bind("""
                UPDATE tasks SET title = :title, description = :description,
                    status = :status, priority = :priority, due_date = :dueDate, category = :category
                WHERE id = :id
                """, input).param("id", id).update();
        if (rows == 0) throw notFound();
        return find(id);
    }

    @Transactional
    public Task changeStatus(long id, Task.Status status) {
        int rows = db.sql("UPDATE tasks SET status = ? WHERE id = ?").params(status.name(), id).update();
        if (rows == 0) throw notFound();
        return find(id);
    }

    void delete(long id) {
        if (db.sql("DELETE FROM tasks WHERE id = ?").param(id).update() == 0) {
            throw notFound();
        }
    }

    private JdbcClient.StatementSpec bind(String sql, TaskInput input) {
        return db.sql(sql)
                .param("title", input.title())
                .param("description", input.description())
                .param("status", input.status().name())
                .param("priority", input.priority().name())
                .param("dueDate", input.dueDate())
                .param("category", input.category());
    }

    private static ResponseStatusException notFound() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy công việc.");
    }
}
