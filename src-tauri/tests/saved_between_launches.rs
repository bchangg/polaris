use project_development_app_lib::projects::{NewProject, repository};
use project_development_app_lib::{columns, db};

#[test]
fn projects_and_columns_are_still_there_after_reopening_the_app() {
    let folder = std::env::temp_dir().join(format!("pda-test-{}", uuid::Uuid::new_v4()));
    std::fs::create_dir(&folder).unwrap();
    let path = folder.join("app.db");

    let mut first_launch = db::open(&path).unwrap();
    let new = NewProject::new("My app", "APP").unwrap();
    let project = repository::create(&mut first_launch, new).unwrap();
    drop(first_launch);

    let second_launch = db::open(&path).unwrap();
    let columns = columns::repository::list(&second_launch, &project.id).unwrap();
    assert_eq!(columns.len(), 4);
    assert_eq!(repository::list(&second_launch).unwrap(), [project]);
    drop(second_launch);

    std::fs::remove_dir_all(folder).unwrap();
}
