"""Tools: the only way the assistant can read or change a user's data.

A model never writes to the database itself. It asks for a tool by name with
JSON arguments; the backend checks the user's permissions and runs the
matching Python function. Add a tool by writing a function in one of these
modules and registering it with @tool in registry.py style.
"""
from .registry import TOOLS, get_tool, schemas  # noqa: F401
from . import fitness, navigation, nutrition  # noqa: F401  (registers the tools)
