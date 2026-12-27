use rusqlite::{Connection, OptionalExtension, Row, params};
use uuid::Uuid;

use super::Label;
use super::model::{COLORS, valid_name};
use crate::error::{AppError, AppResult};

pub fn create(connection: &Connection, project_id: &str, name: &str) -> AppResult<Label> {
    let name = valid_name(name)?;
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
        .map_err(|error| refuse_duplicate(error, name))?;
    Ok(label)
}

pub fn rename(connection: &Connection, id: &str, name: &str) -> AppResult<Label> {
    let name = valid_name(name)?;
    connection
        .query_row(
            "UPDATE labels SET name = ?2, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
             WHERE id = ?1 RETURNING id, name, color",
            [id, name],
            from_row,
        )
        .optional()
        .map_err(|error| refuse_duplicate(error, name))?
        .ok_or_else(|| AppError::Invalid("That label no longer exists.".into()))
}

/// Deletes a label. The database also takes it off the tickets that had it.
pub fn delete(connection: &Connection, id: &str) -> AppResult<()> {
    connection.execute("DELETE FROM labels WHERE id = ?1", [id])?;
    Ok(())
}

/// A project's labels, in alphabetical order.
pub fn list(connection: &Connection, project_id: &str) -> AppResult<Vec<Label>> {
    let mut statement = connection
        .prepare("SELECT id, name, color FROM labels WHERE project_id = ?1 ORDER BY name")?;
    let labels = statement
        .query_map([project_id], from_row)?
        .collect::<Result<_, _>>()?;
    Ok(labels)
}

fn from_row(row: &Row<'_>) -> rusqlite::Result<Label> {
    Ok(Label {
        id: row.get("id")?,
        name: row.get("name")?,
        color: row.get("color")?,
    })
}

/// Explains the error when it means that the project already has a label with this name.
fn refuse_duplicate(error: rusqlite::Error, name: &str) -> AppError {
    match error.sqlite_extended_error_code() {
        Some(rusqlite::ffi::SQLITE_CONSTRAINT_UNIQUE) => {
            AppError::Invalid(format!("This project already has a label called {name}."))
        }
        _ => error.into(),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::projects::{self, NewProject};
    use crate::tickets::{self, Priority, TicketChanges};
    use crate::{columns, db};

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

    #[test]
    fn renames_a_label_and_keeps_its_color() {
        let mut connection = db::open_in_memory();
        let project = add_project(&mut connection, "APP");
        let label = create(&connection, &project, "Bug").unwrap();

        // Changing only the capitals is not a clash with itself.
        assert_eq!(rename(&connection, &label.id, "BUG").unwrap().name, "BUG");
        let renamed = rename(&connection, &label.id, " Defect ").unwrap();
        assert_eq!(renamed.name, "Defect");
        assert_eq!(renamed.color, label.color);
        assert_eq!(list(&connection, &project).unwrap(), [renamed]);
    }

    #[test]
    fn a_rename_follows_the_same_rules_as_a_new_label() {
        let mut connection = db::open_in_memory();
        let project = add_project(&mut connection, "APP");
        create(&connection, &project, "Bug").unwrap();
        let idea = create(&connection, &project, "Idea").unwrap();

        for (id, name, message) in [
            (idea.id.as_str(), " ", "Give the label a name."),
            (
                &idea.id,
                "bug",
                "This project already has a label called bug.",
            ),
            ("missing", "New", "That label no longer exists."),
        ] {
            let error = rename(&connection, id, name).unwrap_err();
            assert_eq!(error.to_string(), message);
        }
        assert_eq!(list(&connection, &project).unwrap()[1], idea);
    }

    #[test]
    fn deleting_a_label_takes_it_off_its_tickets_and_keeps_them() {
        let mut connection = db::open_in_memory();
        let project = add_project(&mut connection, "APP");
        let bug = create(&connection, &project, "Bug").unwrap();
        let idea = create(&connection, &project, "Idea").unwrap();
        let column = &columns::repository::list(&connection, &project).unwrap()[0].id;
        let ticket = tickets::repository::create(&mut connection, column, "a").unwrap();
        let changes = TicketChanges {
            title: "a".into(),
            description: String::new(),
            priority: Priority::None,
            label_ids: vec![bug.id.clone(), idea.id.clone()],
        };
        tickets::repository::update(&mut connection, &ticket.id, &changes).unwrap();

        delete(&connection, &bug.id).unwrap();
        assert_eq!(
            list(&connection, &project).unwrap(),
            std::slice::from_ref(&idea)
        );
        let tickets = tickets::repository::list(&connection, &project).unwrap();
        assert_eq!(tickets.len(), 1);
        assert_eq!(tickets[0].label_ids, [idea.id]);
    }
}
