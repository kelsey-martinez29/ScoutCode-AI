/** Fictional Troop 99 camp data. Rebuilt in memory on every SQL run. Never touches Supabase. */

export const SCHEMA_TABLES: { name: string; columns: string[] }[] = [
  { name: "scouts", columns: ["id", "first_name", "patrol", "rank", "age"] },
  { name: "merit_badges", columns: ["id", "name", "category"] },
  { name: "scout_badges", columns: ["scout_id", "badge_id", "completed_date"] },
  { name: "campouts", columns: ["id", "name", "location", "month"] },
  { name: "attendance", columns: ["scout_id", "campout_id"] },
  { name: "dues", columns: ["scout_id", "amount_paid", "amount_due"] },
];

export const TROOP_SEED_SQL = `
CREATE TABLE scouts (
  id INTEGER PRIMARY KEY,
  first_name TEXT NOT NULL,
  patrol TEXT NOT NULL,
  rank TEXT NOT NULL,
  age INTEGER NOT NULL
);
CREATE TABLE merit_badges (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL
);
CREATE TABLE scout_badges (
  scout_id INTEGER NOT NULL,
  badge_id INTEGER NOT NULL,
  completed_date TEXT NOT NULL
);
CREATE TABLE campouts (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  month TEXT NOT NULL
);
CREATE TABLE attendance (
  scout_id INTEGER NOT NULL,
  campout_id INTEGER NOT NULL
);
CREATE TABLE dues (
  scout_id INTEGER PRIMARY KEY,
  amount_paid INTEGER NOT NULL,
  amount_due INTEGER NOT NULL
);

INSERT INTO scouts (id, first_name, patrol, rank, age) VALUES
  (1, 'Alex', 'Foxes', 'Scout', 12),
  (2, 'Blair', 'Foxes', 'Tenderfoot', 11),
  (3, 'Casey', 'Foxes', 'Second Class', 13),
  (4, 'Drew', 'Eagles', 'Scout', 12),
  (5, 'Eden', 'Eagles', 'First Class', 14),
  (6, 'Finley', 'Eagles', 'Tenderfoot', 11),
  (7, 'Gray', 'Owls', 'Second Class', 13),
  (8, 'Harper', 'Owls', 'Scout', 10),
  (9, 'Indy', 'Owls', 'First Class', 15),
  (10, 'Jules', 'Owls', 'Tenderfoot', 12);

INSERT INTO merit_badges (id, name, category) VALUES
  (1, 'Programming', 'STEM'),
  (2, 'Robotics', 'STEM'),
  (3, 'Hiking', 'Outdoor'),
  (4, 'First Aid', 'Personal'),
  (5, 'Camping', 'Outdoor');

INSERT INTO scout_badges (scout_id, badge_id, completed_date) VALUES
  (1, 1, '2025-03-01'),
  (1, 3, '2025-06-14'),
  (2, 1, '2025-04-02'),
  (3, 2, '2025-05-20'),
  (3, 3, '2025-07-04'),
  (3, 5, '2025-08-16'),
  (4, 3, '2025-06-01'),
  (5, 1, '2025-01-11'),
  (5, 2, '2025-02-18'),
  (5, 4, '2025-03-22'),
  (5, 5, '2025-09-01'),
  (7, 1, '2025-04-19'),
  (7, 4, '2025-05-03'),
  (8, 3, '2025-06-28'),
  (9, 1, '2025-02-02'),
  (9, 2, '2025-03-15'),
  (9, 3, '2025-07-19'),
  (10, 5, '2025-08-30');

INSERT INTO campouts (id, name, location, month) VALUES
  (1, 'Frost Night', 'Pine Ridge', 'January'),
  (2, 'River Weekend', 'Oak Ferry', 'May'),
  (3, 'Star Camp', 'High Meadow', 'August');

INSERT INTO attendance (scout_id, campout_id) VALUES
  (1, 1), (2, 1), (5, 1), (7, 1), (9, 1),
  (1, 2), (3, 2), (4, 2), (6, 2), (8, 2), (10, 2),
  (2, 3), (3, 3), (5, 3), (8, 3), (9, 3), (10, 3);

INSERT INTO dues (scout_id, amount_paid, amount_due) VALUES
  (1, 10, 10),
  (2, 5, 10),
  (3, 10, 10),
  (4, 0, 10),
  (5, 15, 10),
  (6, 10, 10),
  (7, 8, 10),
  (8, 10, 10),
  (9, 10, 12),
  (10, 12, 12);
`;

export const DUES_STARTER_SQL = `SELECT
  s.first_name,
  d.amount_due - d.amount_paid AS balance,
  CASE
    WHEN d.amount_paid >= d.amount_due THEN 'Paid up'
    ELSE 'Owes'
  END AS status
FROM scouts AS s
JOIN dues AS d ON d.scout_id = s.id
ORDER BY status DESC, s.first_name;`;

/** Two planted bugs: s.scout_id is not a column, and SUM adds badge ids instead of counting them. */
export const BADGES_BUGGY_SQL = `SELECT
  s.patrol,
  SUM(sb.badge_id) AS badges_done
FROM scouts AS s
JOIN scout_badges AS sb ON sb.scout_id = s.scout_id
GROUP BY s.patrol
ORDER BY badges_done DESC;`;

export const BADGES_FIXED_SQL = `SELECT
  s.patrol,
  COUNT(sb.badge_id) AS badges_done
FROM scouts AS s
JOIN scout_badges AS sb ON sb.scout_id = s.id
GROUP BY s.patrol
ORDER BY badges_done DESC;`;
