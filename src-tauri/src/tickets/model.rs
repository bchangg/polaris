use serde::{Deserialize, Serialize};

use super::Priority;
use crate::error::{AppError, AppResult};

#[derive(Debug, Clone, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Ticket {
    pub id: String,
    pub column_id: String,
    /// Counts up within the project: the 12 in `PDA-12`.
    pub number: i64,
    pub title: String,
    pub description: String,
    pub priority: Priority,
    pub label_ids: Vec<String>,
}

/// What the ticket form can change, all of it saved together.
#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TicketChanges {
    pub title: String,
    pub description: String,
    pub priority: Priority,
    pub label_ids: Vec<String>,
}

/// Tidies a title, or refuses it if there is nothing in it.
pub(super) fn valid_title(title: &str) -> AppResult<&str> {
    match title.trim() {
        "" => Err(AppError::Invalid("Give the ticket a title.".into())),
        title => Ok(title),
    }
}
