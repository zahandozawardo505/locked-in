from ..engine import NAVIGATION_TARGETS
from .registry import UI, tool


@tool(
    name='navigate',
    description='Open a page of the website for the user.',
    parameters={
        'type': 'object',
        'properties': {'page': {'type': 'string', 'enum': list(NAVIGATION_TARGETS)}},
        'required': ['page'],
        'additionalProperties': False,
    },
    kind=UI,
    summarize=lambda page: f'Open {page.replace("_", " ")}',
)
def navigate(user, page):
    if page not in NAVIGATION_TARGETS:
        raise ValueError('Unknown page.')
    return {'path': NAVIGATION_TARGETS[page]}
