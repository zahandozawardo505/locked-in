from apps.nutrition import services as nutrition

from .registry import READ, WRITE, tool


@tool(
    name='get_today_nutrition',
    description="Read today's calorie and macro totals and the user's daily targets.",
    parameters={'type': 'object', 'properties': {}, 'additionalProperties': False},
    kind=READ,
    summarize=lambda: "Read today's food totals",
)
def get_today_nutrition(user):
    return {'totals': nutrition.day_totals(user), 'targets': nutrition.export_for(user)['targets']}


@tool(
    name='add_meal',
    description="Add a food to today's diary. The model must estimate calories and macros (grams).",
    parameters={
        'type': 'object',
        'properties': {
            'name': {'type': 'string', 'maxLength': 100},
            'cal': {'type': 'number', 'minimum': 0, 'maximum': 5000},
            'protein': {'type': 'number', 'minimum': 0, 'maximum': 500},
            'carbs': {'type': 'number', 'minimum': 0, 'maximum': 500},
            'fat': {'type': 'number', 'minimum': 0, 'maximum': 500},
        },
        'required': ['name', 'cal'],
        'additionalProperties': False,
    },
    kind=WRITE,
    summarize=lambda name, cal, protein=0, carbs=0, fat=0: f'Add "{name}" ({cal:g} kcal) to today',
    refresh=['nutrition'],
)
def add_meal(user, name, cal, protein=0, carbs=0, fat=0):
    meal = nutrition.add_meal(user, name, cal, protein, carbs, fat)
    return {'id': meal.client_id, 'date': meal.day.date.isoformat(), 'name': meal.name}
