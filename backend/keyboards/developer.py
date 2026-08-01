"""Developer panel inline keyboard."""
from aiogram.types import InlineKeyboardMarkup, InlineKeyboardButton


def developer_panel_keyboard() -> InlineKeyboardMarkup:
    return InlineKeyboardMarkup(inline_keyboard=[
        [InlineKeyboardButton(text="➕ Add Project", callback_data="dev:add")],
        [InlineKeyboardButton(text="📋 My Projects", callback_data="dev:projects")],
        [InlineKeyboardButton(text="📊 Statistics", callback_data="dev:stats")],
        [InlineKeyboardButton(text="💰 Revenue", callback_data="dev:revenue")],
        [InlineKeyboardButton(text="⭐ Reviews", callback_data="dev:reviews")],
        [InlineKeyboardButton(text="⬅️ Back", callback_data="profile:me")],
    ])
