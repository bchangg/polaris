use rusqlite::{Connection, params};
use uuid::Uuid;

use super::Column;
use crate::error::AppResult;

const DEFAULT_NAMES: [&str; 4] = ["Backlog", "To do", "In progress", "Done"];

/// Gives a new project its starting columns.
pub fn create_defaults(connection: &Connection, project_id: &str) -> AppResult<()> {
    for (position, name) in (0i64..).zip(DEFAULT_NAMES) {
        connection.execute(
            "INSERT INTO columns (id, project_id, name, position) VALUES (?1, ?2, ?3, ?4)",
            params![Uuid::new_v4().to_string(), project_id, name, position],
        )?;
    }
    Ok(())
}

/// A project's columns, from left to right.
pub fn list(connection: &Connection, project_id: &str) -> AppResult<Vec<Column>> {
    let mut statement = connection
        .prepare("SELECT id, name FROM columns WHERE project_id = ?1 ORDER BY position")?;
    let columns = statement
        .query_map([project_id], |row| {
            Ok(Column {
                id: row.get("id")?,
                name: row.get("name")?,
            })
        })?
        .collect::<Result<_, _>>()?;
    Ok(columns)
}
