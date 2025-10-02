-- Initialize database tables using Prisma schema
-- This script will be executed by Prisma migrate

-- Create enum for user roles
CREATE TYPE "Role" AS ENUM ('USER', 'VIP', 'ADMIN');

-- Create users table
CREATE TABLE "users" (
    "id" SERIAL PRIMARY KEY,
    "name" VARCHAR(20) UNIQUE NOT NULL,
    "email" VARCHAR(40) UNIQUE NOT NULL,
    "password" TEXT NOT NULL,
    "role" "Role" DEFAULT 'USER' NOT NULL,
    "t" VARCHAR(20) DEFAULT 'tieba' NOT NULL,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL
);

-- Create baiduid (Baidu accounts) table
CREATE TABLE "baiduid" (
    "id" SERIAL PRIMARY KEY,
    "uid" INTEGER NOT NULL,
    "bduss" TEXT NOT NULL,
    "stoken" TEXT,
    "name" VARCHAR(40) DEFAULT '' NOT NULL,
    "portrait" VARCHAR(40) DEFAULT '' NOT NULL,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "baiduid_uid_fkey" FOREIGN KEY ("uid") REFERENCES "users"("id") ON DELETE CASCADE
);

CREATE INDEX "baiduid_uid_idx" ON "baiduid"("uid");
CREATE INDEX "baiduid_portrait_idx" ON "baiduid"("portrait");

-- Create tieba table
CREATE TABLE "tieba" (
    "id" SERIAL PRIMARY KEY,
    "uid" INTEGER NOT NULL,
    "pid" INTEGER NOT NULL,
    "fid" INTEGER DEFAULT 0 NOT NULL,
    "tieba" VARCHAR(200) NOT NULL,
    "no" BOOLEAN DEFAULT false NOT NULL,
    "status" INTEGER DEFAULT 0 NOT NULL,
    "latest" SMALLINT DEFAULT 0 NOT NULL,
    "last_error" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "tieba_uid_fkey" FOREIGN KEY ("uid") REFERENCES "users"("id") ON DELETE CASCADE,
    CONSTRAINT "tieba_pid_fkey" FOREIGN KEY ("pid") REFERENCES "baiduid"("id") ON DELETE CASCADE
);

CREATE INDEX "tieba_uid_idx" ON "tieba"("uid");
CREATE INDEX "tieba_latest_idx" ON "tieba"("latest");

-- Create cron jobs table
CREATE TABLE "cron" (
    "name" VARCHAR(40) PRIMARY KEY,
    "orde" INTEGER DEFAULT 0 NOT NULL,
    "file" VARCHAR(100) DEFAULT '' NOT NULL,
    "no" BOOLEAN DEFAULT false NOT NULL,
    "desc" TEXT,
    "freq" INTEGER DEFAULT 0 NOT NULL,
    "lastdo" INTEGER DEFAULT 0 NOT NULL,
    "log" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL
);

-- Create system options table
CREATE TABLE "options" (
    "name" VARCHAR(255) PRIMARY KEY,
    "value" TEXT NOT NULL
);

-- Create user options table
CREATE TABLE "users_options" (
    "id" SERIAL PRIMARY KEY,
    "uid" INTEGER NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "value" TEXT NOT NULL,
    CONSTRAINT "users_options_uid_fkey" FOREIGN KEY ("uid") REFERENCES "users"("id") ON DELETE CASCADE
);

CREATE INDEX "users_options_uid_idx" ON "users_options"("uid");
CREATE INDEX "users_options_name_idx" ON "users_options"("name");

-- Create ban list table (云封禁)
CREATE TABLE "ver4_ban_list" (
    "id" SERIAL PRIMARY KEY,
    "uid" INTEGER NOT NULL,
    "name" TEXT,
    "name_show" TEXT,
    "portrait" TEXT,
    "tieba" TEXT NOT NULL,
    "log" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL
);

-- Create review log table (云审查)
CREATE TABLE "ver4_review_log" (
    "id" SERIAL PRIMARY KEY,
    "uid" INTEGER NOT NULL,
    "tieba" VARCHAR(200) NOT NULL,
    "thread_id" VARCHAR(20) NOT NULL,
    "post_id" VARCHAR(20) NOT NULL,
    "action" VARCHAR(20) NOT NULL,
    "reason" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX "ver4_review_log_uid_idx" ON "ver4_review_log"("uid");
CREATE INDEX "ver4_review_log_tieba_idx" ON "ver4_review_log"("tieba");
