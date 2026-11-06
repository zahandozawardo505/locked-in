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
import re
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


class PlaceholderEngine(AssistantEngine):
    """Stand-in until the real model exists. It is NOT the AI.

    It only recognises a handful of fixed sentences so the whole pipeline
    (permissions, confirmation, saving, navigation, page refresh) can be
    tested end to end. Everything else gets a fixed answer.
    """
    name = 'placeholder'

    WEIGHT_NOW = re.compile(r'\b(?:i\s+)?(?:weigh|weight\s+is|am)\s+(\d{2,3}(?:\.\d+)?)\s*kg\b', re.I)
    WEIGHT_CHANGE = re.compile(r'\b(lost|gained|dropped|put on)\s+(\d{1,2}(?:\.\d+)?)\s*kg\b', re.I)
    PAGES = {
        'tracker': '/tracker', 'nutrition': '/tracker', 'food': '/tracker',
        'workout': '/exercises', 'exercise': '/exercises',
        'profile': '/profile', 'weight': '/profile#history', 'goal': '/profile#goals',
        'coach': '/coaches', 'community': '/community/posts',
    }

    def reply(self, context):
        text = context.message.strip()
        if context.history and context.history[-1].role == 'tool':
            return EngineReply(text=f'Here is what I found: {context.history[-1].content}', emotion='happy')
        if match := self.WEIGHT_CHANGE.search(text):
            sign = -1 if match.group(1).lower() in ('lost', 'dropped') else 1
            amount = float(match.group(2))
            return EngineReply(
                text=f'{"Nice work" if sign < 0 else "Noted"}! I will update your weight by {sign * amount:+g} kg and open your weight history.',
                tool_calls=[ToolCall('change_weight', {'delta_kg': sign * amount}), ToolCall('navigate', {'page': 'weight_history'})],
                emotion='happy',
            )
        if match := self.WEIGHT_NOW.search(text):
            return EngineReply(
                text=f'Got it, I will log {match.group(1)} kg for today.',
                tool_calls=[ToolCall('log_weight', {'weight_kg': float(match.group(1))}), ToolCall('navigate', {'page': 'weight_history'})],
            )
        if re.search(r'\b(summary|how am i doing|progress)\b', text, re.I):
            return EngineReply(text='Let me check your numbers.', tool_calls=[ToolCall('get_progress_summary', {})], emotion='thinking')
        lowered = text.lower()
        for word, path in self.PAGES.items():
            if re.search(rf'\b(open|go to|take me to|show)\b.*\b{word}', lowered):
                page = next(name for name, target in NAVIGATION_TARGETS.items() if target == path)
                return EngineReply(text='Opening it now.', tool_calls=[ToolCall('navigate', {'page': page})])
        return EngineReply(
            text='The Locked-In companion is still being trained. For now I understand phrases like '
                 '"I lost 2 kg", "I weigh 78 kg", "show my progress" or "take me to the tracker".',
            emotion='neutral',
        )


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
