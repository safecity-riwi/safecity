import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateNotifications1797884037474 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
    CREATE TABLE notifications (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL,
      report_id UUID NOT NULL,
      title VARCHAR(150) NOT NULL,
      message TEXT NOT NULL,
      is_read BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      read_at TIMESTAMPTZ,

      CONSTRAINT fk_notifications_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

      CONSTRAINT fk_notifications_report
        FOREIGN KEY (report_id)
        REFERENCES reports(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

      CONSTRAINT chk_notifications_title
        CHECK (title <> ''),

      CONSTRAINT chk_notifications_message
        CHECK (message <> ''),

      CONSTRAINT chk_notifications_read
        CHECK (
          (is_read = FALSE AND read_at IS NULL)
          OR
          (is_read = TRUE AND read_at IS NOT NULL)
        ),

      CONSTRAINT chk_notifications_read_date
        CHECK (
          read_at IS NULL OR read_at >= created_at
        )
    )
  `);

    await queryRunner.query(`
    CREATE INDEX idx_notifications_user_created_at
    ON notifications (user_id, created_at DESC)
  `);

    await queryRunner.query(`
    CREATE INDEX idx_notifications_user_unread
    ON notifications (user_id)
    WHERE is_read = FALSE
  `);

    await queryRunner.query(`
    CREATE INDEX idx_notifications_report_id
    ON notifications (report_id)
  `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE notifications');
  }
}
