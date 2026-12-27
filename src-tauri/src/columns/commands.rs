use tauri::State;

use super::{Column, repository};
use crate::db::Db;
use crate::error::AppResult;

#[tauri::command(async)]
pub fn list_columns(db: State<'_, Db>, project_id: String) -> AppResult<Vec<Column>> {
    repository::list(&db.lock(), &project_id)
}

#[tauri::command(async)]
pub fn create_column(db: State<'_, Db>, project_id: String, name: String) -> AppResult<Column> {
    repository::create(&db.lock(), &project_id, &name)
}

#[tauri::command(async)]
pub fn rename_column(db: State<'_, Db>, id: String, name: String) -> AppResult<()> {
    repository::rename(&db.lock(), &id, &name)
}

#[tauri::command(async)]
pub fn move_column(db: State<'_, Db>, id: String, index: usize) -> AppResult<()> {
    repository::move_to(&mut db.lock(), &id, index)
}

#[tauri::command(async)]
pub fn delete_column(
    db: State<'_, Db>,
    id: String,
    move_tickets_to: Option<String>,
) -> AppResult<()> {
    repository::delete(&mut db.lock(), &id, move_tickets_to.as_deref())
}
