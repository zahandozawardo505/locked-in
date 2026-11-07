"""The plug-in point for the AI team's model.

The website never talks to a model directly. It calls an *engine*: any class
with a `reply(context) -> EngineReply` method. Set AI_ASSISTANT_ENGINE in
backend/.env to the dotted path of your class and the chat endpoint will use it.

What the engine receives (AssistantContext)
    user        profile basics (name, activity level, preferred weight unit)
    snapshot    recent weight, goals, today's food totals, recent workouts
                (empty when the user turned off "use my data")
    page        the path the user is looking at, e.g. "/tracker"
    history     earlier turns, oldest first, including tool results
    tools       JSON-schema descriptions of the tools the engine may call

What the engine returns (EngineReply)
    text        what the companion says
    tool_calls  zero or more ToolCall(name, arguments). The backend checks the
                user's permissions, runs or proposes each call, and, for read
                tools, calls `reply` again with the results in `history`.
    emotion     optional hint for the animated bot ("happy", "thinking", ...)

See docs/ai/INTEGRATION.md for a full example.
"""
from dataclasses import dataclass, field
from importlib import import_module

from django.conf import settings


@dataclass
class ToolCall:
    name: str
    arguments: dict = field(default_factory=dict)


@dataclass
class ChatTurn:
    role: str  # "user", "assistant" or "tool"
    content: str
    tool: str = ''  # set when role == "tool"


@dataclass
class AssistantContext:
    message: str
    user: dict
    snapshot: dict
    page: str
    history: list  # list[ChatTurn]
    tools: list  # JSON schemas from tools.registry.schemas()


@dataclass
class EngineReply:
    text: str
    tool_calls: list = field(default_factory=list)  # list[ToolCall]
    emotion: str = 'neutral'


class AssistantEngine:
    """Subclass this, or write any class with the same `reply` method."""
    name = 'base'

    def reply(self, context: AssistantContext) -> EngineReply:
        raise NotImplementedError


class NotConnectedEngine(AssistantEngine):
    """The default until the AI team plugs in their model.

    It has no abilities: it never reads or changes data, never opens pages,
    and gives the same answer to every message.
    """
    name = 'not-connected'

    def reply(self, context):
        return EngineReply(text="The Locked-In companion isn't connected yet. It will answer here once the AI team's model is plugged in.")


# Pages the assistant may open. Keys are what a model passes to the navigate tool.
NAVIGATION_TARGETS = {
    'home': '/',
    'profile': '/profile',
    'goals': '/profile#goals',
    'measurements': '/profile#measurements',
    'weight_history': '/profile#history',
    'nutrition_tracker': '/tracker',
    'exercises': '/exercises',
    'coaches': '/coaches',
    'nutritionists': '/nutritionists',
    'community': '/community/posts',
}


def get_engine():
    module_path, _, class_name = settings.AI_ASSISTANT_ENGINE.rpartition('.')
    return getattr(import_module(module_path), class_name)()
