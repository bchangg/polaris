use serde::Serialize;

use crate::error::{AppError, AppResult};

#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct Label {
    pub id: String,
    pub name: String,
    /// One of `COLORS`. The frontend decides the exact shade, so it can suit dark mode.
    pub color: String,
}

/// New labels take these in turn.
pub(super) const COLORS: [&str; 6] = ["blue", "green", "orange", "purple", "red", "teal"];

/// Tidies a name, or refuses it if there is nothing in it.
pub(super) fn valid_name(name: &str) -> AppResult<&str> {
    match name.trim() {
        "" => Err(AppError::Invalid("Give the label a name.".into())),
        name => Ok(name),
    }
}
