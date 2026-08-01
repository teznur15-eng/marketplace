"""Marketplace inline keyboards."""
from aiogram.types import InlineKeyboardMarkup, InlineKeyboardButton


def marketplace_keyboard() -> InlineKeyboardMarkup:
    """Marketplace sorting/filter options."""
    return InlineKeyboardMarkup(inline_keyboard=[
        [
            InlineKeyboardButton(text="🔥 Trending", callback_data="market:trending"),
            InlineKeyboardButton(text="🆕 New", callback_data="market:new"),
        ],
        [
            InlineKeyboardButton(text="💰 Cheapest", callback_data="market:price_low"),
            InlineKeyboardButton(text="⭐ Top Rated", callback_data="market:rating"),
        ],
        [
            InlineKeyboardButton(text="🏷 Discount", callback_data="market:discount"),
            InlineKeyboardButton(text="📦 Categories", callback_data="categories:list"),
        ],
        [InlineKeyboardButton(text="🔍 Search", callback_data="market:search")],
    ])


def project_card_keyboard(project_id: str, price: int, purchased: bool = False) -> InlineKeyboardMarkup:
    """Action buttons for a single project card."""
    buttons: list[list[InlineKeyboardButton]] = []

    if purchased or price == 0:
        buttons.append([InlineKeyboardButton(text="📥 Download", callback_data=f"download:{project_id}")])
    else:
        buttons.append([InlineKeyboardButton(text="🛒 Buy", callback_data=f"buy:{project_id}")])

    buttons.append([
        InlineKeyboardButton(text="❤️", callback_data=f"fav:{project_id}"),
        InlineKeyboardButton(text="👁 Details", callback_data=f"detail:{project_id}"),
        InlineKeyboardButton(text="⭐ Review", callback_data=f"review:{project_id}"),
    ])
    return InlineKeyboardMarkup(inline_keyboard=buttons)
