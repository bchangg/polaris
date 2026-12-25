use serde::{Serialize, Serializer};

/// Anything a command can fail with. The frontend receives it as a plain message.
#[derive(Debug)]
pub enum AppError {
    /// The input was not acceptable. The message is written for the person using the app.
    Invalid(String),
    Database(rusqlite::Error),
}

pub type AppResult<T> = Result<T, AppError>;

impl std::fmt::Display for AppError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            AppError::Invalid(message) => write!(f, "{message}"),
            AppError::Database(error) => write!(f, "Database error: {error}"),
        }
    }
}

impl std::error::Error for AppError {}

impl From<rusqlite::Error> for AppError {
    fn from(error: rusqlite::Error) -> Self {
        AppError::Database(error)
    }
}

impl Serialize for AppError {
    fn serialize<S: Serializer>(&self, serializer: S) -> Result<S::Ok, S::Error> {
        serializer.serialize_str(&self.to_string())
    }
}
