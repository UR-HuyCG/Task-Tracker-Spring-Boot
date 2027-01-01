package com.tasktracker;

import java.time.LocalDate;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record TaskInput(
        @NotBlank(message = "Vui lòng nhập tên công việc.")
        @Size(max = 160, message = "Tên công việc tối đa 160 ký tự.") String title,
        @Size(max = 2000, message = "Mô tả tối đa 2.000 ký tự.") String description,
        @NotNull(message = "Vui lòng chọn trạng thái.") Task.Status status,
        @NotNull(message = "Vui lòng chọn mức ưu tiên.") Task.Priority priority,
        LocalDate dueDate,
        @Size(max = 40, message = "Nhãn tối đa 40 ký tự.") String category) {

    public TaskInput {
        title = title == null ? "" : title.strip();
        description = description == null ? "" : description.strip();
        category = category == null ? "" : category.strip();
    }
}
