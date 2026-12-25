ALTER TABLE tb_tasks
    ADD COLUMN due_date_push_count INT NOT NULL DEFAULT 0;

CREATE INDEX idx_tasks_due_date_push_count ON tb_tasks(due_date_push_count);
