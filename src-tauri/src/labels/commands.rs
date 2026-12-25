use tauri::State;

use super::{Label, repository};
use crate::db::Db;
use crate::error::AppResult;

#[tauri::command(async)]
pub fn list_labels(db: State<'_, Db>, project_id: String) -> AppResult<Vec<Label>> {
    repository::list(&db.lock(), &project_id)
}

#[tauri::command(async)]
pub fn create_label(db: State<'_, Db>, project_id: String, name: String) -> AppResult<Label> {
    repository::create(&db.lock(), &project_id, &name)
}
