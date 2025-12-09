use unitel_recruitment;
-- Start a transaction for safety (optional)
START TRANSACTION;

-- Disable foreign key checks to bypass constraints
SET FOREIGN_KEY_CHECKS = 0;

-- Truncate tables in order of dependency (child tables first)
TRUNCATE TABLE _prisma_migrations;
TRUNCATE TABLE career_notifications;
-- Depends on users, applications, interviews
TRUNCATE TABLE interviews;

TRUNCATE TABLE interview_interviewers;
-- Depends on applications, users
TRUNCATE TABLE applications;
-- Depends on positions, users, attachments
TRUNCATE TABLE attachments;
-- Depends on applications, candidate_profiles
TRUNCATE TABLE candidate_profiles;
-- Depends on users
TRUNCATE TABLE audit_logs;
-- Depends on users
TRUNCATE TABLE tokens;
-- Depends on users
TRUNCATE TABLE accounts;
-- Depends on users
TRUNCATE TABLE role_permissions;
-- Depends on roles, permissions
TRUNCATE TABLE role_menus;
-- Depends on roles, menus
TRUNCATE TABLE department_positions;
-- Depends on departments, positions
TRUNCATE TABLE branch_departments;
-- Depends on branches, departments
TRUNCATE TABLE posts;
-- Depends on categories, users
TRUNCATE TABLE translations;
-- Depends on no tables
TRUNCATE TABLE error_logs;
-- Depends on no tables
TRUNCATE TABLE positions;
-- Depends on position_categories, users
TRUNCATE TABLE position_categories;
-- No dependencies
TRUNCATE TABLE categories;
-- No dependencies
TRUNCATE TABLE departments;
-- Depends on no tables (but linked to branch_departments)
TRUNCATE TABLE branches;
-- Depends on districts
TRUNCATE TABLE districts;
-- Depends on provinces
TRUNCATE TABLE provinces;
-- No dependencies
TRUNCATE TABLE permissions;
-- Depends on resources
TRUNCATE TABLE resources;
-- No dependencies
TRUNCATE TABLE menus;
-- Self-referential but can be truncated
TRUNCATE TABLE roles;
-- Depends on no tables (but linked to role_permissions, role_menus)
TRUNCATE TABLE phone_verifications;
-- No dependencies
TRUNCATE TABLE users;
-- Depends on roles, departments, districts

-- Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;

-- Commit the transaction (optional)
COMMIT;

-- Optional: Rollback in case of errors (uncomment to test)
-- ROLLBACK;