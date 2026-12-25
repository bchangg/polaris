//! Opens the SQLite database and shares its connection with the commands.

mod migrations;

use std::path::Path;
use std::sync::{Mutex, MutexGuard, PoisonError};

use rusqlite::Connection;

use crate::error::AppResult;

/// The app's one database connection. Tauri hands it to each command as state.
pub struct Db(Mutex<Connection>);

impl Db {
    pub fn new(connection: Connection) -> Self {
        Db(Mutex::new(connection))
    }

    /// Waits for the connection. Unfinished transactions roll back when a command
    /// panics, so the connection is still safe to use afterwards.
    pub fn lock(&self) -> MutexGuard<'_, Connection> {
        self.0.lock().unwrap_or_else(PoisonError::into_inner)
    }
}

/// Development runs get their own file, so that unfinished work can't touch real
/// tickets. It is the same idea as Rails' development and production databases.
pub fn file_name(is_dev: bool) -> &'static str {
    if is_dev { "app-dev.db" } else { "app.db" }
}

/// Opens the database file, creating it if needed, and brings its tables up to date.
pub fn open(path: &Path) -> AppResult<Connection> {
    prepare(Connection::open(path)?)
}

#[cfg(test)]
pub fn open_in_memory() -> Connection {
    prepare(Connection::open_in_memory().unwrap()).unwrap()
}

fn prepare(mut connection: Connection) -> AppResult<Connection> {
    // SQLite ignores foreign keys unless each connection asks for them.
    connection.pragma_update(None, "foreign_keys", true)?;
    migrations::run(&mut connection)?;
    Ok(connection)
}
