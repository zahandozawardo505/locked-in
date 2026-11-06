"""Long-term memory for the companion (not built yet).

Conversation history already lives in the Message model and is passed to the
engine as `context.history`. This package is for anything longer-lived, such
as facts the user tells the bot ("I'm vegetarian", "I train on Mondays"),
stored per user and added to the context. Ask the user before remembering
personal facts, and let them see and delete what is stored.
"""
