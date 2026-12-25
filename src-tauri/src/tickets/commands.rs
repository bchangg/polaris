use tauri::State;

use super::{Ticket, TicketChanges, repository};
use crate::db::Db;
use crate::error::AppResult;

#[tauri::command(async)]
pub fn list_tickets(db: State<'_, Db>, project_id: String) -> AppResult<Vec<Ticket>> {
    repository::list(&db.lock(), &project_id)
}

#[tauri::command(async)]
pub fn create_ticket(db: State<'_, Db>, column_id: String, title: String) -> AppResult<Ticket> {
    repository::create(&mut db.lock(), &column_id, &title)
}

#[tauri::command(async)]
pub fn update_ticket(db: State<'_, Db>, id: String, changes: TicketChanges) -> AppResult<Ticket> {
    repository::update(&mut db.lock(), &id, &changes)
}

#[tauri::command(async)]
pub fn move_ticket(
    db: State<'_, Db>,
    id: String,
    column_id: String,
    index: usize,
) -> AppResult<()> {
    repository::move_to(&mut db.lock(), &id, &column_id, index)
}

#[tauri::command(async)]
pub fn delete_ticket(db: State<'_, Db>, id: String) -> AppResult<()> {
    repository::delete(&db.lock(), &id)
}
