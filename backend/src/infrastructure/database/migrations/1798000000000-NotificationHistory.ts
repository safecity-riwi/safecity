import type { MigrationInterface, QueryRunner } from 'typeorm';

export class NotificationHistory1798000000000 implements MigrationInterface {
  async up(runner: QueryRunner) {
    await runner.query(`ALTER TABLE notifications
 ADD COLUMN history_id uuid REFERENCES report_status_history(id) ON UPDATE CASCADE ON DELETE RESTRICT,
 ADD CONSTRAINT uq_notifications_history UNIQUE (history_id)`);
  }
  async down(runner: QueryRunner) {
    await runner.query('ALTER TABLE notifications DROP COLUMN history_id');
  }
}
