CREATE TABLE surveys (
  id VARCHAR(36) PRIMARY KEY,
  student_name VARCHAR(100) NOT NULL,
  answers JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_surveys_student_name ON surveys(student_name);
CREATE INDEX idx_surveys_created_at ON surveys(created_at);