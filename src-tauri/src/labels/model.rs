use serde::Serialize;

#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct Label {
    pub id: String,
    pub name: String,
    /// One of `COLORS`. The frontend decides the exact shade, so it can suit dark mode.
    pub color: String,
}

/// New labels take these in turn.
pub(super) const COLORS: [&str; 6] = ["blue", "green", "orange", "purple", "red", "teal"];
