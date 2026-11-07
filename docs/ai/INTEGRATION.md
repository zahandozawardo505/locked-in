# Plugging the AI companion into Locked-In

This is the contract between the website and the AI team's model. The website
side is finished: chat storage, permissions, confirmations, tools that change
user data, navigation and page refresh are built and covered by tests. The
default engine (`NotConnectedEngine`) does nothing: it answers every message
with "not connected yet" and calls no tools. The AI team replaces one class.

```
 Browser (components/Assistant.jsx)
   │  POST /api/assistant/chat/ {message, conversationId, page}
   ▼
 Django (apps/ai_assistant/services.py)
   │  builds AssistantContext ──► YOUR ENGINE.reply(context) ──► EngineReply
   │                                     ▲                          │ text, tool_calls, emotion
   │   read-tool results go back ────────┘                          ▼
   │  checks permissions ─► runs or proposes tools (apps/ai_assistant/tools/)
   ▼
 Response {reply, actions, navigate, refresh}
   │
 Browser shows reply, Confirm/Cancel buttons, reloads data, opens the page
```

## 1. Write an engine

Create `backend/apps/ai_assistant/agents/my_engine.py`:

```python
import json
from pathlib import Path

import requests  # add to requirements.txt if you use it

from apps.ai_assistant.engine import AssistantEngine, EngineReply, ToolCall

SYSTEM = (Path(__file__).resolve().parent.parent / 'prompts' / 'system.md').read_text(encoding='utf-8')


class MyEngine(AssistantEngine):
    name = 'locked-in-companion-v1'

    def reply(self, context):
        messages = [{'role': 'system', 'content': SYSTEM + '\nUser data: ' + json.dumps(context.snapshot)}]
        for turn in context.history:
            messages.append({'role': turn.role, 'content': turn.content})
        # The model server is a separate process (see "Serving" below).
        out = requests.post('http://127.0.0.1:8001/generate', json={
            'messages': messages, 'tools': context.tools, 'page': context.page,
        }, timeout=30).json()
        return EngineReply(
            text=out['text'],
            tool_calls=[ToolCall(call['name'], call['arguments']) for call in out.get('tool_calls', [])],
            emotion=out.get('emotion', 'neutral'),
        )
```

Then point the site at it in `backend/.env` and restart Django:

```
AI_ASSISTANT_ENGINE=apps.ai_assistant.agents.my_engine.MyEngine
```

Notes:

- `context.history` already ends with the user's new message. After a read tool
  runs, `reply` is called again with the tool result appended as a `tool` turn,
  so the engine can answer with real numbers (up to 3 rounds per message).
- Write tools are never run directly by the engine. The backend runs them only
  if the user allowed edits, and asks the user first when "confirm changes" is on.
- Unknown tool names and arguments that break the schema are ignored or
  reported as failed actions, so a model mistake cannot corrupt data.
- Keep `reply` fast. The chat request waits for it.

## 2. What the engine receives

`GET /api/assistant/context/?page=/tracker` (while logged in) returns exactly
what your engine would get. Example:

```json
{
  "message": "",
  "user": {"name": "Alex Smith", "activityLevel": "Moderately active", "role": "member"},
  "snapshot": {
    "today": "2026-11-06",
    "weightUnitPreference": "kg",
    "latestWeight": {"kg": 77.5, "date": "2026-11-06"},
    "goals": [{"id": "alex-goal-0", "title": "Complete strength sessions", "current": 8, "target": 12, "unit": "sessions"}],
    "todayNutrition": {"totals": {"cal": 0, "protein": 0, "carbs": 0, "fat": 0}, "targets": null},
    "recentWorkouts": [{"routineId": "push-day", "date": "2026-10-28", "durationMin": 52, "sets": 5}]
  },
  "page": "/tracker",
  "history": [],
  "tools": [{"name": "log_weight", "kind": "write", "description": "...", "parameters": {"type": "object", "...": "..."}}]
}
```

`snapshot` is empty when the user switched off "Use my data".

## 3. Tools available today

`GET /api/assistant/tools/` lists them with full JSON schemas.

| Tool | Kind | What it does |
| --- | --- | --- |
| `get_progress_summary` | read | Latest weight, 30-day change, goals, recent workouts |
| `get_today_nutrition` | read | Today's calorie/macro totals and targets |
| `log_weight` | write | Save a weigh-in in kg (today or a given date) |
| `change_weight` | write | Apply "I lost 2 kg" style changes to the last weigh-in |
| `update_goal_progress` | write | Set progress on a goal by id |
| `add_meal` | write | Add a food with calories and macros to today |
| `navigate` | ui | Open a page: `weight_history`, `nutrition_tracker`, `goals`, ... |

Add a tool by writing a function with the `@tool(...)` decorator in
`backend/apps/ai_assistant/tools/` (see `fitness.py`). Give it a JSON schema,
a `kind`, a one-line `summarize` (shown on the Confirm card) and the caches to
`refresh` afterwards. Tools call the same service functions the website uses,
so validation rules are shared.

Good next tools: `search_food` (nutrition database lookup), `log_workout`,
`set_nutrition_targets`, `undo_last_action`.

## 4. Permissions the user controls

Stored in `AssistantSettings`, changed from the sliders icon in the chat panel:

| Setting | Default | Effect |
| --- | --- | --- |
| `canReadData` | on | Snapshot and read tools are available |
| `canEditData` | off | Write tools may run; otherwise they show "Allow and save" |
| `confirmChanges` | on | Each change waits for the user's Confirm |
| `allowTrainingUse` | off | The user agrees their anonymised chats may be used as training data |

Admins can switch the whole assistant off from the admin dashboard
(`aiAssistantEnabled`).

## 5. The animated bot

The chat panel fires browser events the animated character can listen to,
without editing the panel:

```js
window.addEventListener('locked-in:assistant-thinking', (e) => setThinking(e.detail));
window.addEventListener('locked-in:assistant-reply', (e) => playAnimation(e.detail.emotion, e.detail.text));
window.dispatchEvent(new Event('locked-in:open-assistant')); // open the chat from anywhere
```

`emotion` comes from `EngineReply.emotion`, so the model decides the bot's mood
("happy", "thinking", "concerned", ...). Agree on a fixed list with the
animation designer.

## 6. Data you can export for training

- `ai_assistant.Message`: every user, assistant and tool turn, with the page and engine name.
- `ai_assistant.AssistantAction`: every proposed change and whether the user
  confirmed, cancelled or it failed. Cancelled actions are useful negative examples.
- Only use conversations from users with `allow_training_use = True`, and strip
  names and emails before they leave the database.

## 7. Serving

Run the model as its own service (for example a small FastAPI app, vLLM, or
Ollama / llama.cpp for a quantised model) on port 8001, and keep Django calling
it over HTTP. That way a slow model or a GPU restart never takes the website down.
