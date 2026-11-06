"""Runs one chat turn: engine -> permission checks -> tools -> reply.

    handle_message(user, text, conversation_id, page)
        1. Saves the user's message.
        2. Builds an AssistantContext (profile, data snapshot, page, history, tools).
        3. Asks the engine for a reply. Read tools run straight away and their
           results go back to the engine (up to MAX_TOOL_ROUNDS times).
        4. Write tools run only if the user allowed edits; if they also asked to
           confirm changes, the action is saved as "needs_confirmation" and the
           panel shows Confirm / Cancel buttons.
        5. Returns the reply, the actions, a page to open and caches to refresh.
"""
from datetime import date as date_type

from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import NotFound, ValidationError

from apps.nutrition import services as nutrition
from apps.progress import services as progress
from apps.workouts import services as workouts

from .engine import AssistantContext, ChatTurn, EngineReply, ToolCall, get_engine
from .models import AssistantAction, AssistantSettings, Conversation, Message
from .tools import get_tool, schemas
from .tools.registry import READ, UI, WRITE

MAX_TOOL_ROUNDS = 3
MAX_TOOL_CALLS = 6
HISTORY_TURNS = 20


# ── Settings ───────────────────────────────────────────────────────────────

def settings_of(user):
    settings, _ = AssistantSettings.objects.get_or_create(user=user)
    return settings


def settings_for(user):
    settings = settings_of(user)
    return {
        'canReadData': settings.can_read_data, 'canEditData': settings.can_edit_data,
        'confirmChanges': settings.confirm_changes, 'allowTrainingUse': settings.allow_training_use,
    }


def update_settings(user, data):
    settings = settings_of(user)
    fields = {'canReadData': 'can_read_data', 'canEditData': 'can_edit_data',
              'confirmChanges': 'confirm_changes', 'allowTrainingUse': 'allow_training_use'}
    for key, field in fields.items():
        if key in data:
            if not isinstance(data[key], bool):
                raise ValidationError({key: 'Use true or false.'})
            setattr(settings, field, data[key])
    settings.save()
    return settings_for(user)


# ── Context for the engine ─────────────────────────────────────────────────

def snapshot_for(user):
    """A compact, model-friendly view of the user's data."""
    latest = progress.latest_weight(user)
    tracker = progress.settings_of(user)
    return {
        'today': date_type.today().isoformat(),
        'weightUnitPreference': tracker.weight_unit,
        'latestWeight': {'kg': latest.weight_kg, 'date': latest.date.isoformat()} if latest else None,
        'goals': [{'id': goal.client_id, 'title': goal.title, 'current': goal.current, 'target': goal.target, 'unit': goal.unit}
                  for goal in user.goals.all()[:20]],
        'todayNutrition': {'totals': nutrition.day_totals(user), 'targets': nutrition.export_for(user)['targets']},
        'recentWorkouts': workouts.recent_summary(user),
    }


def history_for(conversation):
    messages = list(conversation.messages.order_by('-created_at', '-id')[:HISTORY_TURNS])
    return [ChatTurn(role=message.role, content=message.content, tool=message.metadata.get('tool', '')) for message in reversed(messages)]


def build_context(user, conversation, text, page):
    settings = settings_of(user)
    return AssistantContext(
        message=text,
        user={'name': user.full_name, 'activityLevel': user.activity_level or None, 'role': user.role},
        snapshot=snapshot_for(user) if settings.can_read_data else {},
        page=page,
        history=history_for(conversation),
        tools=[schema for schema in schemas() if settings.can_read_data or schema['kind'] != READ],
    )


# ── Tool arguments ─────────────────────────────────────────────────────────

def validate_arguments(schema, arguments):
    """A small JSON-Schema subset check, enough for the tool schemas in tools/."""
    if not isinstance(arguments, dict):
        raise ValueError('Arguments must be an object.')
    properties = schema.get('properties', {})
    unknown = set(arguments) - set(properties)
    if unknown and schema.get('additionalProperties') is False:
        raise ValueError(f'Unknown argument: {sorted(unknown)[0]}.')
    for name in schema.get('required', []):
        if name not in arguments:
            raise ValueError(f'Missing argument: {name}.')
    for name, value in arguments.items():
        rules = properties.get(name, {})
        kind = rules.get('type')
        if kind == 'number' and (isinstance(value, bool) or not isinstance(value, (int, float))):
            raise ValueError(f'{name} must be a number.')
        if kind == 'string' and not isinstance(value, str):
            raise ValueError(f'{name} must be text.')
        if kind == 'number':
            if 'minimum' in rules and value < rules['minimum'] or 'maximum' in rules and value > rules['maximum']:
                raise ValueError(f'{name} is out of range.')
        if kind == 'string' and 'maxLength' in rules and len(value) > rules['maxLength']:
            raise ValueError(f'{name} is too long.')
        if 'enum' in rules and value not in rules['enum']:
            raise ValueError(f'{name} must be one of {", ".join(rules["enum"])}.')


def _run(tool, user, arguments):
    with transaction.atomic():
        return tool.handler(user, **arguments)


def _error_text(exc):
    detail = getattr(exc, 'detail', None)
    if isinstance(detail, dict):
        value = next(iter(detail.values()), 'Could not do that.')
        return str(value[0] if isinstance(value, list) else value)
    return str(exc) or 'Could not do that.'


def action_json(action):
    return {'id': action.pk, 'tool': action.tool, 'summary': action.summary, 'status': action.status,
            'result': action.result, 'error': action.error}


# ── One chat turn ──────────────────────────────────────────────────────────

def handle_message(user, text, conversation_id=None, page='/'):
    text = (text or '').strip()
    if not text or len(text) > 1000:
        raise ValidationError({'message': 'Write a message of up to 1,000 characters.'})
    if conversation_id:
        conversation = Conversation.objects.filter(user=user, pk=conversation_id).first()
        if conversation is None:
            raise NotFound('Conversation not found.')
    else:
        conversation = Conversation.objects.create(user=user)
    Message.objects.create(conversation=conversation, role=Message.Role.USER, content=text, metadata={'page': page})

    settings = settings_of(user)
    engine = get_engine()
    context = build_context(user, conversation, text, page)
    actions, navigate_to, refresh, calls_made = [], None, set(), 0
    reply = EngineReply(text='')

    for _ in range(MAX_TOOL_ROUNDS):
        reply = engine.reply(context)
        read_results = []
        for call in reply.tool_calls:
            calls_made += 1
            if calls_made > MAX_TOOL_CALLS:
                break
            outcome = _process_call(user, settings, call)
            if outcome['kind'] == READ and outcome.get('result') is not None:
                read_results.append(ChatTurn(role='tool', content=str(outcome['result']), tool=call.name))
                Message.objects.create(conversation=conversation, role=Message.Role.TOOL, content=str(outcome['result'])[:4000],
                                       metadata={'tool': call.name, 'arguments': call.arguments})
            if outcome['kind'] == UI and outcome.get('path'):
                navigate_to = outcome['path']
            if outcome.get('action') is not None:
                actions.append(outcome['action'])
                if outcome['action'].status == AssistantAction.Status.DONE:
                    refresh.update(get_tool(call.name).refresh)
        if not read_results:
            break
        context.history = context.history + [ChatTurn(role='assistant', content=reply.text)] + read_results

    assistant_message = Message.objects.create(
        conversation=conversation, role=Message.Role.ASSISTANT, content=reply.text[:4000],
        metadata={'engine': getattr(engine, 'name', type(engine).__name__), 'emotion': reply.emotion},
    )
    AssistantAction.objects.filter(pk__in=[action.pk for action in actions]).update(message=assistant_message)
    conversation.save(update_fields=['updated_at'])
    return {
        'conversationId': conversation.pk,
        'reply': {'id': assistant_message.pk, 'text': reply.text, 'emotion': reply.emotion},
        'actions': [action_json(action) for action in actions],
        'navigate': navigate_to,
        'refresh': sorted(refresh),
    }


def _process_call(user, settings, call):
    if not isinstance(call, ToolCall):
        call = ToolCall(**call)
    tool = get_tool(call.name)
    if tool is None:
        return {'kind': None}
    try:
        validate_arguments(tool.parameters, call.arguments)
        summary = tool.summarize(**call.arguments)[:200]
    except (ValueError, TypeError) as exc:
        if tool.kind == WRITE:
            action = AssistantAction.objects.create(user=user, tool=tool.name, arguments=call.arguments, summary=tool.name,
                                                    status=AssistantAction.Status.FAILED, error=str(exc)[:300])
            return {'kind': WRITE, 'action': action}
        return {'kind': tool.kind}

    if tool.kind == UI:
        try:
            return {'kind': UI, **tool.handler(user, **call.arguments)}
        except ValueError:
            return {'kind': UI}

    if tool.kind == READ:
        if not settings.can_read_data:
            return {'kind': READ, 'result': 'The user has not allowed the assistant to read their data.'}
        return {'kind': READ, 'result': _run(tool, user, call.arguments)}

    # WRITE
    base = {'user': user, 'tool': tool.name, 'arguments': call.arguments, 'summary': summary}
    if not settings.can_edit_data:
        return {'kind': WRITE, 'action': AssistantAction.objects.create(**base, status=AssistantAction.Status.NEEDS_PERMISSION)}
    if settings.confirm_changes:
        return {'kind': WRITE, 'action': AssistantAction.objects.create(**base, status=AssistantAction.Status.NEEDS_CONFIRMATION)}
    return {'kind': WRITE, 'action': _execute(AssistantAction(**base), user)}


def _execute(action, user):
    tool = get_tool(action.tool)
    try:
        action.result = _run(tool, user, action.arguments)
        action.status = AssistantAction.Status.DONE
    except Exception as exc:  # validation errors from the services, bad dates, ...
        action.status = AssistantAction.Status.FAILED
        action.error = _error_text(exc)[:300]
    action.resolved_at = timezone.now()
    action.save()
    return action


def resolve_action(user, action_id, confirm):
    action = AssistantAction.objects.filter(user=user, pk=action_id).first()
    if action is None:
        raise NotFound('Action not found.')
    if action.status not in (AssistantAction.Status.NEEDS_CONFIRMATION, AssistantAction.Status.NEEDS_PERMISSION):
        raise ValidationError({'detail': 'This action was already handled.'})
    if not confirm:
        action.status = AssistantAction.Status.REJECTED
        action.resolved_at = timezone.now()
        action.save()
        return {'action': action_json(action), 'refresh': []}
    if action.status == AssistantAction.Status.NEEDS_PERMISSION and not settings_of(user).can_edit_data:
        raise ValidationError({'detail': 'Allow the assistant to edit your data first.'})
    action = _execute(action, user)
    refresh = list(get_tool(action.tool).refresh) if action.status == AssistantAction.Status.DONE else []
    return {'action': action_json(action), 'refresh': refresh}


def conversation_messages(user, conversation_id):
    conversation = Conversation.objects.filter(user=user, pk=conversation_id).first()
    if conversation is None:
        raise NotFound('Conversation not found.')
    return [
        {'id': message.pk, 'role': message.role, 'text': message.content, 'createdAt': message.created_at.isoformat(),
         'actions': [action_json(action) for action in message.actions.all()]}
        for message in conversation.messages.exclude(role=Message.Role.TOOL)
    ]
