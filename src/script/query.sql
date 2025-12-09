use unitel_recruitment;

select * from positions;

ALTER TABLE positions AUTO_INCREMENT = 1 delete from positions;

delete from applications;

update positions set closing_date = '2026-01-01';

SELECT COUNT(*)
FROM interviews
WHERE
    WEEK(scheduled_at, 1) = WEEK(NOW(), 1);

-- Show only "draft" jobs
SELECT * FROM positions WHERE status = 'draft';

-- Show active (published and not expired)
SELECT *
FROM positions
WHERE
    status = 'published'
    AND (
        closing_date IS NULL
        OR closing_date >= NOW()
    );

-- Show expired (published but closing date passed)
SELECT *
FROM positions
WHERE
    status = 'published'
    AND closing_date < NOW();

SELECT *
FROM positions
WHERE
    status = 'published'
    AND closing_date < NOW();

-- Show manually closed
SELECT * FROM positions WHERE status = 'closed';

SELECT
    SUM(status = 'draft') AS draft_count,
    SUM(status = 'closed') AS closed_count,
    SUM(
        status = 'published'
        AND (
            closing_date IS NULL
            OR closing_date >= NOW()
        )
    ) AS open_count,
    SUM(
        status = 'published'
        AND closing_date < NOW()
    ) AS expired_count
FROM positions;

SELECT *
FROM positions
WHERE
    status = 'published'
    AND closing_date BETWEEN NOW() AND DATE_ADD(NOW(), INTERVAL 7 DAY);

select status from positions;