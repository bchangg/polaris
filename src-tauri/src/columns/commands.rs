use tauri::State;

use super::{Column, repository};
use crate::db::Db;
use crate::error::AppResult;

#[tauri::command(async)]
pub fn list_columns(db: State<'_, Db>, project_id: String) -> AppResult<Vec<Column>> {
    repository::list(&db.lock(), &project_id)
}
