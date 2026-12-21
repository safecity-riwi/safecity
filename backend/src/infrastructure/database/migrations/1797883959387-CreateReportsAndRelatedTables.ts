import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateReportsAndRelatedTables1797883959387 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Reports
    await queryRunner.query(`
    CREATE TABLE reports (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      tracking_code VARCHAR(20) NOT NULL,
      reporter_id UUID NOT NULL,
      category_id UUID NOT NULL,
      title VARCHAR(150) NOT NULL,
      description TEXT NOT NULL,
      current_status VARCHAR(30) NOT NULL DEFAULT 'pending',
      priority VARCHAR(20) NOT NULL DEFAULT 'medium',
      latitude NUMERIC(9,6) NOT NULL,
      longitude NUMERIC(9,6) NOT NULL,
      address_reference VARCHAR(255),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      deleted_at TIMESTAMPTZ,

      CONSTRAINT uq_reports_tracking_code
        UNIQUE (tracking_code),

      CONSTRAINT fk_reports_reporter
        FOREIGN KEY (reporter_id)
        REFERENCES users(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

      CONSTRAINT fk_reports_category
        FOREIGN KEY (category_id)
        REFERENCES categories(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

      CONSTRAINT chk_reports_tracking_code
        CHECK (tracking_code <> ''),

      CONSTRAINT chk_reports_title
        CHECK (title <> ''),

      CONSTRAINT chk_reports_description
        CHECK (description <> ''),

      CONSTRAINT chk_reports_status
        CHECK (current_status IN (
          'pending', 'in_review', 'assigned',
          'in_progress', 'resolved', 'rejected', 'closed'
        )),

      CONSTRAINT chk_reports_priority
        CHECK (priority IN ('low', 'medium', 'high', 'critical')),

      CONSTRAINT chk_reports_latitude
        CHECK (latitude BETWEEN -90 AND 90),

      CONSTRAINT chk_reports_longitude
        CHECK (longitude BETWEEN -180 AND 180)
    )
  `);

    // Report indexes
    await queryRunner.query(`
    CREATE INDEX idx_reports_reporter_id
    ON reports (reporter_id)
    WHERE deleted_at IS NULL
  `);

    await queryRunner.query(`
    CREATE INDEX idx_reports_category_id
    ON reports (category_id)
    WHERE deleted_at IS NULL
  `);

    await queryRunner.query(`
    CREATE INDEX idx_reports_status_created_at
    ON reports (current_status, created_at DESC)
    WHERE deleted_at IS NULL
  `);

    // Report evidences
    await queryRunner.query(`
    CREATE TABLE report_evidences (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      report_id UUID NOT NULL,
      uploaded_by_id UUID NOT NULL,
      file_url VARCHAR(500) NOT NULL,
      storage_key VARCHAR(255) NOT NULL,
      mime_type VARCHAR(100) NOT NULL,
      file_size_bytes INTEGER NOT NULL,
      evidence_type VARCHAR(30) NOT NULL DEFAULT 'initial',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

      CONSTRAINT uq_report_evidences_storage_key
        UNIQUE (storage_key),

      CONSTRAINT fk_report_evidences_report
        FOREIGN KEY (report_id)
        REFERENCES reports(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

      CONSTRAINT fk_report_evidences_uploaded_by
        FOREIGN KEY (uploaded_by_id)
        REFERENCES users(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

      CONSTRAINT chk_report_evidences_url
        CHECK (file_url <> ''),

      CONSTRAINT chk_report_evidences_storage_key
        CHECK (storage_key <> ''),

      CONSTRAINT chk_report_evidences_mime_type
        CHECK (mime_type IN (
          'image/jpeg', 'image/png', 'image/webp'
        )),

      CONSTRAINT chk_report_evidences_file_size
        CHECK (file_size_bytes > 0),

      CONSTRAINT chk_report_evidences_type
        CHECK (evidence_type IN ('initial', 'resolution'))
    )
  `);

    await queryRunner.query(`
    CREATE INDEX idx_report_evidences_report_id
    ON report_evidences (report_id)
  `);

    await queryRunner.query(`
    CREATE INDEX idx_report_evidences_uploaded_by_id
    ON report_evidences (uploaded_by_id)
  `);

    // Report assignments
    await queryRunner.query(`
    CREATE TABLE report_assignments (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      report_id UUID NOT NULL,
      operator_id UUID NOT NULL,
      assigned_by_id UUID NOT NULL,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      notes TEXT,
      assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      unassigned_at TIMESTAMPTZ,

      CONSTRAINT fk_report_assignments_report
        FOREIGN KEY (report_id)
        REFERENCES reports(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

      CONSTRAINT fk_report_assignments_operator
        FOREIGN KEY (operator_id)
        REFERENCES users(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

      CONSTRAINT fk_report_assignments_assigned_by
        FOREIGN KEY (assigned_by_id)
        REFERENCES users(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

      CONSTRAINT chk_report_assignments_dates
        CHECK (
          unassigned_at IS NULL OR
          unassigned_at >= assigned_at
        ),

      CONSTRAINT chk_report_assignments_active
        CHECK (
          (is_active = TRUE AND unassigned_at IS NULL)
          OR
          (is_active = FALSE AND unassigned_at IS NOT NULL)
        )
    )
  `);

    await queryRunner.query(`
    CREATE UNIQUE INDEX uq_report_assignments_active_report
    ON report_assignments (report_id)
    WHERE is_active = TRUE
  `);

    await queryRunner.query(`
    CREATE INDEX idx_report_assignments_operator_active
    ON report_assignments (operator_id)
    WHERE is_active = TRUE
  `);

    await queryRunner.query(`
    CREATE INDEX idx_report_assignments_report_id
    ON report_assignments (report_id)
  `);

    // Report status history
    await queryRunner.query(`
    CREATE TABLE report_status_history (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      report_id UUID NOT NULL,
      changed_by_id UUID NOT NULL,
      previous_status VARCHAR(30),
      new_status VARCHAR(30) NOT NULL,
      comment TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

      CONSTRAINT fk_report_status_history_report
        FOREIGN KEY (report_id)
        REFERENCES reports(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

      CONSTRAINT fk_report_status_history_changed_by
        FOREIGN KEY (changed_by_id)
        REFERENCES users(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

      CONSTRAINT chk_report_status_history_previous
        CHECK (
          previous_status IS NULL
          OR previous_status IN (
            'pending', 'in_review', 'assigned',
            'in_progress', 'resolved', 'rejected', 'closed'
          )
        ),

      CONSTRAINT chk_report_status_history_new
        CHECK (new_status IN (
          'pending', 'in_review', 'assigned',
          'in_progress', 'resolved', 'rejected', 'closed'
        ))
    )
  `);

    await queryRunner.query(`
    CREATE INDEX idx_report_status_history_report_created
    ON report_status_history (report_id, created_at ASC)
  `);

    await queryRunner.query(`
    CREATE INDEX idx_report_status_history_changed_by
    ON report_status_history (changed_by_id)
  `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE report_status_history');
    await queryRunner.query('DROP TABLE report_assignments');
    await queryRunner.query('DROP TABLE report_evidences');
    await queryRunner.query('DROP TABLE reports');
  }
}
