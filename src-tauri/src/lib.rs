pub mod columns;
pub mod db;
pub mod error;
pub mod labels;
pub mod projects;
pub mod tickets;

use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            // On a Mac this is ~/Library/Application Support/<identifier>.
            let folder = app.path().app_data_dir()?;
            std::fs::create_dir_all(&folder)?;
            app.manage(db::Db::new(db::open(
                &folder.join(db::file_name(tauri::is_dev())),
            )?));
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            projects::commands::list_projects,
            projects::commands::create_project,
            columns::commands::list_columns,
            columns::commands::create_column,
            columns::commands::rename_column,
            columns::commands::move_column,
            columns::commands::delete_column,
            labels::commands::list_labels,
            labels::commands::create_label,
            labels::commands::rename_label,
            labels::commands::delete_label,
            tickets::commands::list_tickets,
            tickets::commands::create_ticket,
            tickets::commands::update_ticket,
            tickets::commands::move_ticket,
            tickets::commands::delete_ticket,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
