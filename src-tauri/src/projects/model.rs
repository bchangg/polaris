use serde::Serialize;

use crate::error::{AppError, AppResult};

#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct Project {
    pub id: String,
    pub name: String,
    /// The prefix of the project's ticket numbers, such as `PDA` in `PDA-12`.
    pub key: String,
}

/// A name and key that have passed validation, like a valid Rails model before saving.
#[derive(Debug, PartialEq)]
pub struct NewProject {
    pub(super) name: String,
    pub(super) key: String,
}

impl NewProject {
    pub fn new(name: &str, key: &str) -> AppResult<Self> {
        let name = name.trim();
        if name.is_empty() {
            return Err(AppError::Invalid("Give the project a name.".into()));
        }

        let key = key.trim().to_ascii_uppercase();
        let starts_with_letter = key.starts_with(|c: char| c.is_ascii_uppercase());
        let only_letters_and_digits = key.chars().all(|c| c.is_ascii_alphanumeric());
        if !(2..=10).contains(&key.len()) || !starts_with_letter || !only_letters_and_digits {
            return Err(AppError::Invalid(
                "The key must be 2 to 10 letters or numbers, starting with a letter.".into(),
            ));
        }

        Ok(NewProject {
            name: name.to_string(),
            key,
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn tidies_the_name_and_key() {
        let project = NewProject::new("  My app ", " app2 ").unwrap();
        assert_eq!(
            (project.name.as_str(), project.key.as_str()),
            ("My app", "APP2")
        );
    }

    #[test]
    fn rejects_a_blank_name() {
        assert!(NewProject::new("   ", "APP").is_err());
    }

    #[test]
    fn rejects_keys_that_would_not_work_in_a_ticket_number() {
        for key in ["", "A", "2APP", "MY-APP", "MY APP", "ÉTÉ", "ABCDEFGHIJK"] {
            assert!(NewProject::new("My app", key).is_err(), "accepted {key:?}");
        }
    }
}
