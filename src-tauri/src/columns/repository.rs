use rusqlite::{Connection, OptionalExtension, params};
use uuid::Uuid;

use super::Column;
use super::model::valid_name;
use crate::error::{AppError, AppResult};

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

/// Adds a column to the right of the others.
pub fn create(connection: &Connection, project_id: &str, name: &str) -> AppResult<Column> {
    let column = Column {
        id: Uuid::new_v4().to_string(),
        name: valid_name(name)?.to_string(),
    };
    let added = connection.execute(
        "INSERT INTO columns (id, project_id, name, position)
         SELECT ?1, id, ?3,
                (SELECT coalesce(max(position) + 1, 0) FROM columns WHERE project_id = ?2)
         FROM projects WHERE id = ?2",
        params![column.id, project_id, column.name],
    )?;
    if added == 0 {
        return Err(AppError::Invalid("That project no longer exists.".into()));
    }
    Ok(column)
}

pub fn rename(connection: &Connection, id: &str, name: &str) -> AppResult<()> {
    let renamed = connection.execute(
        "UPDATE columns SET name = ?2, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
         WHERE id = ?1",
        [id, valid_name(name)?],
    )?;
    if renamed == 0 { Err(missing()) } else { Ok(()) }
}

/// Puts a column at a place on its board, counting from 0 without the column itself.
/// A place past the end means last.
pub fn move_to(connection: &mut Connection, id: &str, index: usize) -> AppResult<()> {
    let transaction = connection.transaction()?;
    let project_id = project_of(&transaction, id)?;
    let mut ids: Vec<String> = list(&transaction, &project_id)?
        .into_iter()
        .map(|column| column.id)
        .filter(|other| other != id)
        .collect();
    ids.insert(index.min(ids.len()), id.into());

    for (position, id) in (0i64..).zip(&ids) {
        transaction.execute(
            "UPDATE columns SET position = ?2 WHERE id = ?1",
            params![id, position],
        )?;
    }
    transaction.commit()?;
    Ok(())
}

/// Deletes a column. If it has tickets, they go to the bottom of another one, in order.
pub fn delete(
    connection: &mut Connection,
    id: &str,
    move_tickets_to: Option<&str>,
) -> AppResult<()> {
    let transaction = connection.transaction()?;
    let project_id = project_of(&transaction, id)?;
    if list(&transaction, &project_id)?.len() == 1 {
        return Err(AppError::Invalid(
            "A board needs at least one column.".into(),
        ));
    }

    if let Some(destination) = move_tickets_to {
        if destination == id {
            return Err(AppError::Invalid(
                "Choose a different column to move the tickets to.".into(),
            ));
        }
        if project_of(&transaction, destination)? != project_id {
            return Err(AppError::Invalid(
                "Tickets can't move to another project.".into(),
            ));
        }
        transaction.execute(
            "UPDATE tickets
             SET column_id = ?2,
                 position = position +
                     (SELECT coalesce(max(position) + 1, 0) FROM tickets WHERE column_id = ?2),
                 updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
             WHERE column_id = ?1",
            [id, destination],
        )?;
    }

    let has_tickets: bool = transaction.query_row(
        "SELECT EXISTS (SELECT 1 FROM tickets WHERE column_id = ?1)",
        [id],
        |row| row.get(0),
    )?;
    if has_tickets {
        return Err(AppError::Invalid(
            "Choose a column to move the tickets to.".into(),
        ));
    }
    transaction.execute("DELETE FROM columns WHERE id = ?1", [id])?;
    transaction.commit()?;
    Ok(())
}

fn project_of(connection: &Connection, id: &str) -> AppResult<String> {
    connection
        .query_row(
            "SELECT project_id FROM columns WHERE id = ?1",
            [id],
            |row| row.get(0),
        )
        .optional()?
        .ok_or_else(missing)
}

fn missing() -> AppError {
    AppError::Invalid("That column no longer exists.".into())
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::projects::{self, NewProject};
    use crate::{db, tickets};

    /// Adds a project and returns its ID and its columns.
    fn add_project(connection: &mut Connection, key: &str) -> (String, Vec<Column>) {
        let new = NewProject::new("My app", key).unwrap();
        let id = projects::repository::create(connection, new).unwrap().id;
        let columns = list(connection, &id).unwrap();
        (id, columns)
    }

    fn names(connection: &Connection, project: &str) -> Vec<String> {
        let columns = list(connection, project).unwrap();
        columns.into_iter().map(|column| column.name).collect()
    }

    /// Every ticket's title and column, top to bottom.
    fn tickets(connection: &Connection, project: &str) -> Vec<(String, String)> {
        tickets::repository::list(connection, project)
            .unwrap()
            .into_iter()
            .map(|ticket| (ticket.title, ticket.column_id))
            .collect()
    }

    #[test]
    fn a_new_column_goes_last() {
        let mut connection = db::open_in_memory();
        let (project, _) = add_project(&mut connection, "APP");

        let column = create(&connection, &project, " Review ").unwrap();
        assert_eq!(column.name, "Review");
        assert_eq!(list(&connection, &project).unwrap().last(), Some(&column));
    }

    #[test]
    fn renames_a_column() {
        let mut connection = db::open_in_memory();
        let (project, columns) = add_project(&mut connection, "APP");

        rename(&connection, &columns[1].id, " Next ").unwrap();
        assert_eq!(
            names(&connection, &project),
            ["Backlog", "Next", "In progress", "Done"]
        );
    }

    #[test]
    fn rejects_a_blank_name() {
        let mut connection = db::open_in_memory();
        let (project, columns) = add_project(&mut connection, "APP");

        assert!(create(&connection, &project, "  ").is_err());
        assert!(rename(&connection, &columns[0].id, "  ").is_err());
        assert_eq!(list(&connection, &project).unwrap(), columns);
    }

    #[test]
    fn moves_a_column_to_any_place() {
        for (from, index, expected) in [
            (0, 2, ["To do", "In progress", "Backlog", "Done"]),
            (3, 0, ["Done", "Backlog", "To do", "In progress"]),
            (0, 99, ["To do", "In progress", "Done", "Backlog"]),
        ] {
            let mut connection = db::open_in_memory();
            let (project, columns) = add_project(&mut connection, "APP");
            move_to(&mut connection, &columns[from].id, index).unwrap();
            assert_eq!(names(&connection, &project), expected);
        }
    }

    #[test]
    fn a_missing_column_or_project_is_refused() {
        let mut connection = db::open_in_memory();
        let gone = "That column no longer exists.";
        let errors = [
            rename(&connection, "missing", "a").unwrap_err(),
            move_to(&mut connection, "missing", 0).unwrap_err(),
            delete(&mut connection, "missing", None).unwrap_err(),
        ];
        assert!(errors.iter().all(|error| error.to_string() == gone));
        assert_eq!(
            create(&connection, "missing", "a").unwrap_err().to_string(),
            "That project no longer exists."
        );
    }

    #[test]
    fn deletes_an_empty_column() {
        let mut connection = db::open_in_memory();
        let (project, columns) = add_project(&mut connection, "APP");

        delete(&mut connection, &columns[1].id, None).unwrap();
        assert_eq!(
            names(&connection, &project),
            ["Backlog", "In progress", "Done"]
        );
    }

    #[test]
    fn a_deleted_columns_tickets_go_to_the_bottom_of_another_in_order() {
        let mut connection = db::open_in_memory();
        let (project, columns) = add_project(&mut connection, "APP");
        let (from, to) = (&columns[0].id, &columns[1].id);
        let mut ids = Vec::new();
        for title in ["a", "b", "c"] {
            ids.push(
                tickets::repository::create(&mut connection, from, title)
                    .unwrap()
                    .id,
            );
        }
        tickets::repository::move_to(&mut connection, &ids[2], from, 0).unwrap();
        for title in ["x", "y"] {
            tickets::repository::create(&mut connection, to, title).unwrap();
        }

        delete(&mut connection, from, Some(to)).unwrap();
        let expected = ["x", "y", "c", "a", "b"].map(|title| (title.to_string(), to.clone()));
        assert_eq!(tickets(&connection, &project), expected);
    }

    #[test]
    fn a_refused_delete_changes_nothing() {
        let mut connection = db::open_in_memory();
        let (project, columns) = add_project(&mut connection, "ONE");
        let (_, elsewhere) = add_project(&mut connection, "TWO");
        let id = &columns[0].id;
        tickets::repository::create(&mut connection, id, "a").unwrap();
        let before = tickets(&connection, &project);

        for (destination, message) in [
            (None, "Choose a column to move the tickets to."),
            (
                Some(id.as_str()),
                "Choose a different column to move the tickets to.",
            ),
            (Some("missing"), "That column no longer exists."),
            (
                Some(elsewhere[0].id.as_str()),
                "Tickets can't move to another project.",
            ),
        ] {
            let error = delete(&mut connection, id, destination).unwrap_err();
            assert_eq!(error.to_string(), message);
            assert_eq!(list(&connection, &project).unwrap(), columns);
            assert_eq!(tickets(&connection, &project), before);
        }
    }

    #[test]
    fn the_last_column_cannot_be_deleted() {
        let mut connection = db::open_in_memory();
        let (project, columns) = add_project(&mut connection, "APP");
        for column in &columns[1..] {
            delete(&mut connection, &column.id, None).unwrap();
        }

        let error = delete(&mut connection, &columns[0].id, None).unwrap_err();
        assert_eq!(error.to_string(), "A board needs at least one column.");
        assert_eq!(names(&connection, &project), ["Backlog"]);
    }
}
