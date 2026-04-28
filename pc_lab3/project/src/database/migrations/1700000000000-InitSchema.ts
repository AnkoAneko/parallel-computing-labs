import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitSchema1700000000000 implements MigrationInterface {
  name = 'InitSchema1700000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // ─── users ───────────────────────────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE "users" (
        "id"         UUID        NOT NULL DEFAULT gen_random_uuid(),
        "name"       VARCHAR     NOT NULL,
        "email"      VARCHAR     NOT NULL,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "PK_users" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_users_email" UNIQUE ("email")
      )
    `);

    // ─── subscription_plans ──────────────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE "subscription_plans" (
        "id"            UUID          NOT NULL DEFAULT gen_random_uuid(),
        "name"          VARCHAR       NOT NULL,
        "price"         NUMERIC(10,2) NOT NULL,
        "duration_days" INT           NOT NULL,
        "description"   TEXT          NOT NULL DEFAULT '',
        "created_at"    TIMESTAMPTZ   NOT NULL DEFAULT now(),
        CONSTRAINT "PK_plans" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_plans_name" UNIQUE ("name")
      )
    `);

    // ─── subscriptions ────────────────────────────────────────────────────────
    await queryRunner.query(`
      CREATE TYPE "subscription_status_enum" AS ENUM ('ACTIVE', 'INACTIVE', 'EXPIRED')
    `);

    await queryRunner.query(`
      CREATE TABLE "subscriptions" (
        "id"         UUID                     NOT NULL DEFAULT gen_random_uuid(),
        "user_id"    UUID                     NOT NULL,
        "plan_id"    UUID                     NOT NULL,
        "status"     "subscription_status_enum" NOT NULL DEFAULT 'ACTIVE',
        "start_date" TIMESTAMPTZ              NOT NULL,
        "end_date"   TIMESTAMPTZ              NOT NULL,
        "created_at" TIMESTAMPTZ              NOT NULL DEFAULT now(),
        CONSTRAINT "PK_subscriptions" PRIMARY KEY ("id"),
        CONSTRAINT "FK_subscriptions_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_subscriptions_plan" FOREIGN KEY ("plan_id") REFERENCES "subscription_plans"("id") ON DELETE RESTRICT
      )
    `);

    // ─── payments ─────────────────────────────────────────────────────────────
    await queryRunner.query(`
      CREATE TYPE "payment_status_enum" AS ENUM ('PENDING', 'PAID', 'FAILED')
    `);

    await queryRunner.query(`
      CREATE TABLE "payments" (
        "id"              UUID                  NOT NULL DEFAULT gen_random_uuid(),
        "subscription_id" UUID                  NOT NULL,
        "amount"          NUMERIC(10,2)         NOT NULL,
        "status"          "payment_status_enum" NOT NULL DEFAULT 'PENDING',
        "paid_at"         TIMESTAMPTZ,
        "created_at"      TIMESTAMPTZ           NOT NULL DEFAULT now(),
        CONSTRAINT "PK_payments" PRIMARY KEY ("id"),
        CONSTRAINT "FK_payments_subscription" FOREIGN KEY ("subscription_id") REFERENCES "subscriptions"("id") ON DELETE CASCADE
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "payments"`);
    await queryRunner.query(`DROP TYPE "payment_status_enum"`);
    await queryRunner.query(`DROP TABLE "subscriptions"`);
    await queryRunner.query(`DROP TYPE "subscription_status_enum"`);
    await queryRunner.query(`DROP TABLE "subscription_plans"`);
    await queryRunner.query(`DROP TABLE "users"`);
  }
}
