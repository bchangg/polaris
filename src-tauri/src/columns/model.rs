use serde::Serialize;

use crate::error::{AppError, AppResult};

#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct Column {
    pub id: String,
    pub name: String,
}

/// Tidies a name, or refuses it if there is nothing in it.
pub(super) fn valid_name(name: &str) -> AppResult<&str> {
    match name.trim() {
        "" => Err(AppError::Invalid("Give the column a name.".into())),
        name => Ok(name),
    }
}
