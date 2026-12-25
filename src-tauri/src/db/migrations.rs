//! Runs the SQL files in `src-tauri/migrations`, in order, once each.
//!
//! SQLite's `user_version` records how many have run, so it plays the part of
//! Rails' `schema_migrations` table. Never edit a migration that has been merged:
//! add a new one, because existing databases have already run the old one.

use rusqlite::Connection;

use crate::error::{AppError, AppResult};

const MIGRATIONS: &[&str] = &[
    include_str!("../../migrations/0001_create_projects_and_columns.sql"),
    include_str!("../../migrations/0002_create_tickets_and_labels.sql"),
];

pub fn run(connection: &mut Connection) -> AppResult<()> {
    apply(connection, MIGRATIONS)
}

fn apply(connection: &mut Connection, migrations: &[&str]) -> AppResult<()> {
    let applied: u32 = connection.pragma_query_value(None, "user_version", |row| row.get(0))?;
    let applied = applied as usize;

    if applied > migrations.len() {
        return Err(AppError::Invalid(
            "This database was last opened by a newer version of the app.".into(),
        ));
    }

    for (index, sql) in migrations.iter().enumerate().skip(applied) {
        let transaction = connection.transaction()?;
        transaction.execute_batch(sql)?;
        transaction.pragma_update(None, "user_version", index as u32 + 1)?;
        transaction.commit()?;
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    const FIRST: &str = "CREATE TABLE a (id TEXT);";
    const SECOND: &str = "CREATE TABLE b (id TEXT);";

    fn version(connection: &Connection) -> u32 {
        connection
            .pragma_query_value(None, "user_version", |row| row.get(0))
            .unwrap()
    }

    #[test]
    fn runs_only_the_migrations_that_have_not_run_yet() {
        let mut connection = Connection::open_in_memory().unwrap();
        apply(&mut connection, &[FIRST]).unwrap();
        // Running FIRST a second time would fail, because table `a` already exists.
        apply(&mut connection, &[FIRST, SECOND]).unwrap();
        assert_eq!(version(&connection), 2);
    }

    #[test]
    fn undoes_a_migration_that_fails_partway() {
        let mut connection = Connection::open_in_memory().unwrap();
        let broken = "CREATE TABLE a (id TEXT); NOT SQL;";
        assert!(apply(&mut connection, &[broken]).is_err());
        assert_eq!(version(&connection), 0);
        apply(&mut connection, &[FIRST]).unwrap();
    }

    #[test]
    fn refuses_a_database_from_a_newer_version() {
        let mut connection = Connection::open_in_memory().unwrap();
        apply(&mut connection, &[FIRST, SECOND]).unwrap();
        assert!(apply(&mut connection, &[FIRST]).is_err());
    }
}
