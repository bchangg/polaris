use rusqlite::{Connection, ErrorCode, params};
use uuid::Uuid;

use super::{NewProject, Project};
use crate::columns;
use crate::error::{AppError, AppResult};

/// Saves a project together with its starting columns.
pub fn create(connection: &mut Connection, new: NewProject) -> AppResult<Project> {
    let project = Project {
        id: Uuid::new_v4().to_string(),
        name: new.name,
        key: new.key,
    };

    let transaction = connection.transaction()?;
    transaction
        .execute(
            "INSERT INTO projects (id, name, key) VALUES (?1, ?2, ?3)",
            params![project.id, project.name, project.key],
        )
        .map_err(|error| match error.sqlite_error_code() {
            // The key is the only value here that can clash.
            Some(ErrorCode::ConstraintViolation) => AppError::Invalid(format!(
                "Another project already uses the key {}.",
                project.key
            )),
            _ => error.into(),
        })?;
    columns::repository::create_defaults(&transaction, &project.id)?;
    transaction.commit()?;

    Ok(project)
}

/// Every project, in alphabetical order.
pub fn list(connection: &Connection) -> AppResult<Vec<Project>> {
    let mut statement = connection
        .prepare("SELECT id, name, key FROM projects ORDER BY name COLLATE NOCASE, key")?;
    let projects = statement
        .query_map([], |row| {
            Ok(Project {
                id: row.get("id")?,
                name: row.get("name")?,
                key: row.get("key")?,
            })
        })?
        .collect::<Result<_, _>>()?;
    Ok(projects)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::db;

    fn new(name: &str, key: &str) -> NewProject {
        NewProject::new(name, key).unwrap()
    }

    #[test]
    fn a_new_project_starts_with_four_columns_in_order() {
        let mut connection = db::open_in_memory();
        let project = create(&mut connection, new("My app", "APP")).unwrap();

        let columns = columns::repository::list(&connection, &project.id).unwrap();
        let names: Vec<_> = columns.iter().map(|column| column.name.as_str()).collect();
        assert_eq!(names, ["Backlog", "To do", "In progress", "Done"]);
    }

    #[test]
    fn lists_projects_alphabetically_whatever_their_case() {
        let mut connection = db::open_in_memory();
        for (name, key) in [("zebra", "ZEB"), ("Mango", "MAN"), ("apple", "APL")] {
            create(&mut connection, new(name, key)).unwrap();
        }

        let names: Vec<_> = list(&connection)
            .unwrap()
            .into_iter()
            .map(|project| project.name)
            .collect();
        assert_eq!(names, ["apple", "Mango", "zebra"]);
    }

    #[test]
    fn a_key_can_be_used_only_once() {
        let mut connection = db::open_in_memory();
        create(&mut connection, new("First", "APP")).unwrap();

        let error = create(&mut connection, new("Second", "app")).unwrap_err();
        assert_eq!(
            error.to_string(),
            "Another project already uses the key APP."
        );
        assert_eq!(list(&connection).unwrap().len(), 1);
    }
}
