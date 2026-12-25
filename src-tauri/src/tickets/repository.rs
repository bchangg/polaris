use std::collections::HashMap;

use rusqlite::{Connection, OptionalExtension, Row, params};
use uuid::Uuid;

use super::model::valid_title;
use super::{Ticket, TicketChanges};
use crate::error::{AppError, AppResult};

/// Adds a ticket to the bottom of a column and gives it the project's next number.
pub fn create(connection: &mut Connection, column_id: &str, title: &str) -> AppResult<Ticket> {
    let title = valid_title(title)?;
    let id = Uuid::new_v4().to_string();

    let transaction = connection.transaction()?;
    // The project keeps the count, so a deleted ticket's number is never reused.
    let (project_id, number): (String, i64) = transaction
        .query_row(
            "UPDATE projects SET next_ticket_number = next_ticket_number + 1
             WHERE id = (SELECT project_id FROM columns WHERE id = ?1)
             RETURNING id, next_ticket_number - 1",
            [column_id],
            |row| Ok((row.get(0)?, row.get(1)?)),
        )
        .optional()?
        .ok_or_else(|| AppError::Invalid("That column no longer exists.".into()))?;
    transaction.execute(
        "INSERT INTO tickets (id, project_id, column_id, number, title, position)
         VALUES (?1, ?2, ?3, ?4, ?5,
                 (SELECT coalesce(max(position) + 1, 0) FROM tickets WHERE column_id = ?3))",
        params![id, project_id, column_id, number, title],
    )?;
    let ticket = find(&transaction, &id)?;
    transaction.commit()?;
    Ok(ticket)
}

/// Every ticket in a project. Tickets in the same column are in order, top to bottom.
pub fn list(connection: &Connection, project_id: &str) -> AppResult<Vec<Ticket>> {
    let mut tickets = connection
        .prepare("SELECT * FROM tickets WHERE project_id = ?1 ORDER BY position, number")?
        .query_map([project_id], from_row)?
        .collect::<Result<Vec<_>, _>>()?;

    let mut labels: HashMap<String, Vec<String>> = HashMap::new();
    let mut statement = connection.prepare(
        "SELECT ticket_id, label_id FROM ticket_labels
         JOIN tickets ON tickets.id = ticket_id
         WHERE tickets.project_id = ?1",
    )?;
    let mut rows = statement.query([project_id])?;
    while let Some(row) = rows.next()? {
        labels.entry(row.get(0)?).or_default().push(row.get(1)?);
    }

    for ticket in &mut tickets {
        ticket.label_ids = labels.remove(&ticket.id).unwrap_or_default();
    }
    Ok(tickets)
}

pub fn update(connection: &mut Connection, id: &str, changes: &TicketChanges) -> AppResult<Ticket> {
    let title = valid_title(&changes.title)?;

    let transaction = connection.transaction()?;
    transaction.execute(
        "UPDATE tickets SET title = ?2, description = ?3, priority = ?4,
                            updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
         WHERE id = ?1",
        params![id, title, changes.description, changes.priority.as_str()],
    )?;
    transaction.execute("DELETE FROM ticket_labels WHERE ticket_id = ?1", [id])?;
    for label_id in &changes.label_ids {
        // Matching on the project keeps out labels that belong to another one.
        transaction.execute(
            "INSERT OR IGNORE INTO ticket_labels (ticket_id, label_id)
             SELECT tickets.id, labels.id FROM tickets
             JOIN labels ON labels.project_id = tickets.project_id
             WHERE tickets.id = ?1 AND labels.id = ?2",
            [id, label_id],
        )?;
    }
    let ticket = find(&transaction, id)?;
    transaction.commit()?;
    Ok(ticket)
}

/// Puts a ticket at a place in a column, counting from 0 without the ticket itself.
/// A place past the end means the bottom.
pub fn move_to(
    connection: &mut Connection,
    id: &str,
    column_id: &str,
    index: usize,
) -> AppResult<()> {
    let transaction = connection.transaction()?;
    let project_id = |sql: &str, id: &str, missing: &str| -> AppResult<String> {
        transaction
            .query_row(sql, [id], |row| row.get(0))
            .optional()?
            .ok_or_else(|| AppError::Invalid(missing.into()))
    };
    let ticket_project = project_id(
        "SELECT project_id FROM tickets WHERE id = ?1",
        id,
        "That ticket no longer exists.",
    )?;
    let column_project = project_id(
        "SELECT project_id FROM columns WHERE id = ?1",
        column_id,
        "That column no longer exists.",
    )?;
    if ticket_project != column_project {
        return Err(AppError::Invalid(
            "A ticket can't move to another project.".into(),
        ));
    }

    let mut ids = transaction
        .prepare(
            "SELECT id FROM tickets WHERE column_id = ?1 AND id != ?2 ORDER BY position, number",
        )?
        .query_map([column_id, id], |row| row.get(0))?
        .collect::<Result<Vec<String>, _>>()?;
    ids.insert(index.min(ids.len()), id.into());

    transaction.execute(
        "UPDATE tickets SET column_id = ?2, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
         WHERE id = ?1",
        [id, column_id],
    )?;
    for (position, id) in (0i64..).zip(&ids) {
        transaction.execute(
            "UPDATE tickets SET position = ?2 WHERE id = ?1",
            params![id, position],
        )?;
    }
    transaction.commit()?;
    Ok(())
}

pub fn delete(connection: &Connection, id: &str) -> AppResult<()> {
    connection.execute("DELETE FROM tickets WHERE id = ?1", [id])?;
    Ok(())
}

fn find(connection: &Connection, id: &str) -> AppResult<Ticket> {
    let mut ticket = connection
        .query_row("SELECT * FROM tickets WHERE id = ?1", [id], from_row)
        .optional()?
        .ok_or_else(|| AppError::Invalid("That ticket no longer exists.".into()))?;
    ticket.label_ids = connection
        .prepare("SELECT label_id FROM ticket_labels WHERE ticket_id = ?1")?
        .query_map([id], |row| row.get(0))?
        .collect::<Result<_, _>>()?;
    Ok(ticket)
}

/// Reads a ticket's own row. Its labels are in another table and are filled in after.
fn from_row(row: &Row<'_>) -> rusqlite::Result<Ticket> {
    Ok(Ticket {
        id: row.get("id")?,
        column_id: row.get("column_id")?,
        number: row.get("number")?,
        title: row.get("title")?,
        description: row.get("description")?,
        priority: row.get("priority")?,
        label_ids: Vec::new(),
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::projects::{self, NewProject};
    use crate::tickets::Priority;
    use crate::{columns, db, labels};

    /// Adds a project and returns its ID and the ID of its first column.
    fn add_project(connection: &mut Connection, key: &str) -> (String, String) {
        let new = NewProject::new("My app", key).unwrap();
        let project = projects::repository::create(connection, new).unwrap();
        let columns = columns::repository::list(connection, &project.id).unwrap();
        (project.id, columns[0].id.clone())
    }

    fn changes(title: &str, label_ids: Vec<String>) -> TicketChanges {
        TicketChanges {
            title: title.into(),
            description: "Some **details**".into(),
            priority: Priority::High,
            label_ids,
        }
    }

    #[test]
    fn numbers_count_up_from_one_in_each_project() {
        let mut connection = db::open_in_memory();
        let (_, first) = add_project(&mut connection, "ONE");
        let (_, second) = add_project(&mut connection, "TWO");

        assert_eq!(create(&mut connection, &first, "a").unwrap().number, 1);
        assert_eq!(create(&mut connection, &first, "b").unwrap().number, 2);
        assert_eq!(create(&mut connection, &second, "c").unwrap().number, 1);
    }

    #[test]
    fn a_deleted_tickets_number_is_not_reused() {
        let mut connection = db::open_in_memory();
        let (project, column) = add_project(&mut connection, "APP");
        let ticket = create(&mut connection, &column, "a").unwrap();
        delete(&connection, &ticket.id).unwrap();

        assert_eq!(list(&connection, &project).unwrap(), []);
        assert_eq!(create(&mut connection, &column, "b").unwrap().number, 2);
    }

    #[test]
    fn a_refused_ticket_does_not_use_up_a_number() {
        let mut connection = db::open_in_memory();
        let (_, column) = add_project(&mut connection, "APP");

        assert!(create(&mut connection, &column, "  ").is_err());
        assert!(create(&mut connection, "missing", "a").is_err());
        assert_eq!(create(&mut connection, &column, "a").unwrap().number, 1);
    }

    #[test]
    fn new_tickets_go_to_the_bottom_of_the_column() {
        let mut connection = db::open_in_memory();
        let (project, column) = add_project(&mut connection, "APP");
        for title in ["first", "second", "third"] {
            create(&mut connection, &column, title).unwrap();
        }

        let tickets = list(&connection, &project).unwrap();
        let titles: Vec<_> = tickets.iter().map(|ticket| ticket.title.as_str()).collect();
        assert_eq!(titles, ["first", "second", "third"]);
    }

    #[test]
    fn saves_every_change_and_replaces_the_labels() {
        let mut connection = db::open_in_memory();
        let (project, column) = add_project(&mut connection, "APP");
        let bug = labels::repository::create(&connection, &project, "Bug").unwrap();
        let idea = labels::repository::create(&connection, &project, "Idea").unwrap();
        let id = create(&mut connection, &column, "Old").unwrap().id;

        update(&mut connection, &id, &changes("Old", vec![bug.id])).unwrap();
        let saved = update(
            &mut connection,
            &id,
            &changes(" New ", vec![idea.id.clone()]),
        )
        .unwrap();

        assert_eq!(saved.title, "New");
        assert_eq!(saved.description, "Some **details**");
        assert_eq!(saved.priority, Priority::High);
        assert_eq!(saved.label_ids, [idea.id]);
        assert_eq!(list(&connection, &project).unwrap(), [saved]);
    }

    #[test]
    fn ignores_labels_from_another_project() {
        let mut connection = db::open_in_memory();
        let (_, column) = add_project(&mut connection, "ONE");
        let (other, _) = add_project(&mut connection, "TWO");
        let label = labels::repository::create(&connection, &other, "Bug").unwrap();
        let id = create(&mut connection, &column, "a").unwrap().id;

        let saved = update(&mut connection, &id, &changes("a", vec![label.id])).unwrap();
        assert!(saved.label_ids.is_empty());
    }

    #[test]
    fn a_missing_ticket_cannot_be_changed() {
        let mut connection = db::open_in_memory();
        let error = update(&mut connection, "missing", &changes("a", vec![])).unwrap_err();
        assert_eq!(error.to_string(), "That ticket no longer exists.");
    }

    /// Adds a ticket for each title and returns their IDs, top to bottom.
    fn add_tickets(connection: &mut Connection, column: &str, titles: &[&str]) -> Vec<String> {
        titles
            .iter()
            .map(|title| create(connection, column, title).unwrap().id)
            .collect()
    }

    /// The titles in a column, top to bottom.
    fn titles(connection: &Connection, project: &str, column: &str) -> Vec<String> {
        list(connection, project)
            .unwrap()
            .into_iter()
            .filter(|ticket| ticket.column_id == column)
            .map(|ticket| ticket.title)
            .collect()
    }

    #[test]
    fn moves_a_ticket_up_and_down_its_column() {
        let mut connection = db::open_in_memory();
        let (project, column) = add_project(&mut connection, "APP");
        let ids = add_tickets(&mut connection, &column, &["a", "b", "c"]);

        move_to(&mut connection, &ids[0], &column, 1).unwrap();
        assert_eq!(titles(&connection, &project, &column), ["b", "a", "c"]);
        move_to(&mut connection, &ids[2], &column, 0).unwrap();
        assert_eq!(titles(&connection, &project, &column), ["c", "b", "a"]);
    }

    #[test]
    fn moves_a_ticket_to_any_place_in_another_column() {
        // An index past the end means the bottom.
        for (index, expected) in [
            (0, ["x", "a", "b"]),
            (1, ["a", "x", "b"]),
            (2, ["a", "b", "x"]),
            (99, ["a", "b", "x"]),
        ] {
            let mut connection = db::open_in_memory();
            let (project, from) = add_project(&mut connection, "APP");
            let to = columns::repository::list(&connection, &project).unwrap()[1]
                .id
                .clone();
            let ids = add_tickets(&mut connection, &from, &["x", "y"]);
            add_tickets(&mut connection, &to, &["a", "b"]);

            move_to(&mut connection, &ids[0], &to, index).unwrap();
            assert_eq!(titles(&connection, &project, &to), expected);
            assert_eq!(titles(&connection, &project, &from), ["y"]);
        }
    }

    #[test]
    fn moves_a_ticket_into_an_empty_column() {
        let mut connection = db::open_in_memory();
        let (project, from) = add_project(&mut connection, "APP");
        let to = columns::repository::list(&connection, &project).unwrap()[1]
            .id
            .clone();
        let ids = add_tickets(&mut connection, &from, &["a"]);

        move_to(&mut connection, &ids[0], &to, 0).unwrap();
        assert_eq!(titles(&connection, &project, &to), ["a"]);
        assert!(titles(&connection, &project, &from).is_empty());
    }

    #[test]
    fn a_new_ticket_still_goes_to_the_bottom_after_a_move() {
        let mut connection = db::open_in_memory();
        let (project, column) = add_project(&mut connection, "APP");
        let ids = add_tickets(&mut connection, &column, &["a", "b"]);

        move_to(&mut connection, &ids[0], &column, 1).unwrap();
        add_tickets(&mut connection, &column, &["c"]);
        assert_eq!(titles(&connection, &project, &column), ["b", "a", "c"]);
    }

    #[test]
    fn a_refused_move_changes_nothing() {
        let mut connection = db::open_in_memory();
        let (project, column) = add_project(&mut connection, "ONE");
        let (_, elsewhere) = add_project(&mut connection, "TWO");
        let ids = add_tickets(&mut connection, &column, &["a", "b"]);

        for (id, column_id, message) in [
            ("missing", column.as_str(), "That ticket no longer exists."),
            (&ids[0], "missing", "That column no longer exists."),
            (
                &ids[0],
                elsewhere.as_str(),
                "A ticket can't move to another project.",
            ),
        ] {
            let error = move_to(&mut connection, id, column_id, 1).unwrap_err();
            assert_eq!(error.to_string(), message);
            assert_eq!(titles(&connection, &project, &column), ["a", "b"]);
        }
    }

    #[test]
    fn only_the_moved_ticket_counts_as_updated() {
        let mut connection = db::open_in_memory();
        let (_, column) = add_project(&mut connection, "APP");
        let ids = add_tickets(&mut connection, &column, &["a", "b"]);
        connection
            .execute("UPDATE tickets SET updated_at = 'before'", [])
            .unwrap();

        move_to(&mut connection, &ids[0], &column, 1).unwrap();
        let unchanged: Vec<String> = connection
            .prepare("SELECT id FROM tickets WHERE updated_at = 'before'")
            .unwrap()
            .query_map([], |row| row.get(0))
            .unwrap()
            .collect::<Result<_, _>>()
            .unwrap();
        assert_eq!(unchanged, [ids[1].clone()]);
    }
}
