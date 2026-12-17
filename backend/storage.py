"""SQLite storage for bookings (file-based, no DB server needed)."""
import os
import sqlite3
import time

BASE = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE, "data", "bookings.db")


def _conn() -> sqlite3.Connection:
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS bookings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            ref TEXT NOT NULL UNIQUE,
            package_id TEXT,
            package_name TEXT,
            date TEXT,
            time_slot TEXT,
            guests INTEGER,
            name TEXT,
            phone TEXT,
            amount_usd REAL,
            estimated_total_usd REAL,
            notes TEXT,
            source TEXT,
            psid TEXT,
            created_at INTEGER
        )
        """
    )
    return conn


def save_booking(booking: dict, ref: str) -> int:
    conn = _conn()
    try:
        cur = conn.execute(
            """
            INSERT INTO bookings (
                ref, package_id, package_name, date, time_slot, guests,
                name, phone, amount_usd, estimated_total_usd, notes, source, psid, created_at
            ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
            """,
            (
                ref,
                booking.get("package_id"),
                booking.get("package_name"),
                booking.get("date"),
                booking.get("time_slot"),
                booking.get("guests"),
                booking.get("name"),
                booking.get("phone"),
                booking.get("amount_usd"),
                booking.get("estimated_total_usd"),
                booking.get("notes"),
                booking.get("source", "unknown"),
                booking.get("psid"),
                int(time.time()),
            ),
        )
        conn.commit()
        return cur.lastrowid
    finally:
        conn.close()


def recent(limit: int = 50) -> list[dict]:
    conn = _conn()
    try:
        conn.row_factory = sqlite3.Row
        rows = conn.execute(
            "SELECT * FROM bookings ORDER BY created_at DESC LIMIT ?", (limit,)
        ).fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()
