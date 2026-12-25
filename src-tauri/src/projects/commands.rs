use tauri::State;

use super::{NewProject, Project, repository};
use crate::db::Db;
use crate::error::AppResult;

#[tauri::command(async)]
pub fn list_projects(db: State<'_, Db>) -> AppResult<Vec<Project>> {
    repository::list(&db.lock())
}

#[tauri::command(async)]
pub fn create_project(db: State<'_, Db>, name: String, key: String) -> AppResult<Project> {
    repository::create(&mut db.lock(), NewProject::new(&name, &key)?)
}
