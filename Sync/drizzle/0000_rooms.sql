CREATE TABLE rooms (
 id TEXT PRIMARY KEY,
 accountant TEXT NOT NULL UNIQUE,
 manager TEXT NOT NULL UNIQUE,
 expires INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE decisions (
 room TEXT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
 rev INTEGER NOT NULL,
 month INTEGER NOT NULL,
 action TEXT NOT NULL,
 note TEXT NOT NULL,
 created INTEGER NOT NULL,
 amount INTEGER NOT NULL,
 snapshot TEXT,
 PRIMARY KEY(room,rev)
);
