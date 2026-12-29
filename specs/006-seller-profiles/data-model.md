# Data Model

A public seller profile is a projection of the current public profile fields and any persisted skill metadata. It exists when at least one listing has a recorded publication date. A single seller skill record holds its bounded ordered list, including an explicitly empty list. Stored order and review records provide the public aggregates. Offer state and auction deadline determine the active offer list.
