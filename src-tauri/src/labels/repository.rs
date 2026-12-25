use rusqlite::{Connection, params};
use uuid::Uuid;

use super::Label;
use super::model::COLORS;
use crate::error::{AppError, AppResult};

pub fn create(connection: &Connection, project_id: &str, name: &str) -> AppResult<Label> {
    let name = name.trim();
    if name.is_empty() {
        return Err(AppError::Invalid("Give the label a name.".into()));
    }

    let existing: u32 = connection.query_row(
        "SELECT count(*) FROM labels WHERE project_id = ?1",
        [project_id],
        |row| row.get(0),
    )?;
    let label = Label {
        id: Uuid::new_v4().to_string(),
        name: name.to_string(),
        color: COLORS[existing as usize % COLORS.len()].to_string(),
    };

    connection
        .execute(
            "INSERT INTO labels (id, project_id, name, color) VALUES (?1, ?2, ?3, ?4)",
            params![label.id, project_id, label.name, label.color],
        )
        .map_err(|error| match error.sqlite_extended_error_code() {
            Some(rusqlite::ffi::SQLITE_CONSTRAINT_UNIQUE) => AppError::Invalid(format!(
                "This project already has a label called {}.",
                label.name
            )),
            _ => error.into(),
        })?;
    Ok(label)
}

/// A project's labels, in alphabetical order.
pub fn list(connection: &Connection, project_id: &str) -> AppResult<Vec<Label>> {
    let mut statement = connection
        .prepare("SELECT id, name, color FROM labels WHERE project_id = ?1 ORDER BY name")?;
    let labels = statement
        .query_map([project_id], |row| {
            Ok(Label {
                id: row.get("id")?,
                name: row.get("name")?,
                color: row.get("color")?,
            })
        })?
        .collect::<Result<_, _>>()?;
    Ok(labels)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::db;
    use crate::projects::{self, NewProject};

    fn add_project(connection: &mut Connection, key: &str) -> String {
        let new = NewProject::new("My app", key).unwrap();
        projects::repository::create(connection, new).unwrap().id
    }

    #[test]
    fn lists_labels_alphabetically_whatever_their_case() {
        let mut connection = db::open_in_memory();
        let project = add_project(&mut connection, "APP");
        for name in ["feature", " Bug "] {
            create(&connection, &project, name).unwrap();
        }

        let labels = list(&connection, &project).unwrap();
        let names: Vec<_> = labels.iter().map(|label| label.name.as_str()).collect();
        assert_eq!(names, ["Bug", "feature"]);
        assert_ne!(labels[0].color, labels[1].color);
    }

    #[test]
    fn a_name_can_be_used_once_per_project() {
        let mut connection = db::open_in_memory();
        let first = add_project(&mut connection, "ONE");
        let second = add_project(&mut connection, "TWO");
        create(&connection, &first, "Bug").unwrap();

        assert!(create(&connection, &first, "bug").is_err());
        assert!(create(&connection, &second, "bug").is_ok());
    }

    #[test]
    fn rejects_a_blank_name() {
        let mut connection = db::open_in_memory();
        let project = add_project(&mut connection, "APP");
        assert!(create(&connection, &project, "  ").is_err());
    }
}
