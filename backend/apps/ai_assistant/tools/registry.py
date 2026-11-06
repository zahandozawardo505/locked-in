from dataclasses import dataclass
from typing import Callable

READ, WRITE, UI = 'read', 'write', 'ui'


@dataclass
class Tool:
    name: str
    description: str
    parameters: dict  # JSON Schema for the arguments
    kind: str  # READ (no permission needed beyond "use my data"), WRITE (changes data), UI (moves the page)
    handler: Callable  # handler(user, **arguments) -> dict
    summarize: Callable  # summarize(**arguments) -> short sentence shown to the user
    refresh: tuple = ()  # frontend caches to reload after it runs: "fitness", "nutrition", ...

    def schema(self):
        """OpenAI/Anthropic-style function description for the model."""
        return {'name': self.name, 'description': self.description, 'parameters': self.parameters, 'kind': self.kind}


TOOLS = {}


def tool(*, name, description, parameters, kind, summarize, refresh=()):
    def register(handler):
        TOOLS[name] = Tool(name, description, parameters, kind, handler, summarize, tuple(refresh))
        return handler
    return register


def get_tool(name):
    return TOOLS.get(name)


def schemas():
    return [item.schema() for item in TOOLS.values()]
