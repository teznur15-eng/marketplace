"""Main menu reply keyboard."""
from aiogram.types import ReplyKeyboardMarkup, KeyboardButton, InlineKeyboardMarkup, InlineKeyboardButton


def main_menu_keyboard() -> ReplyKeyboardMarkup:
    """Primary reply keyboard shown under the chat input."""
    kb = [
        [KeyboardButton(text="🏠 Home"), KeyboardButton(text="🛍 Marketplace")],
        [KeyboardButton(text="📦 Categories"), KeyboardButton(text="🔍 Search")],
        [KeyboardButton(text="❤️ Favorites"), KeyboardButton(text="🛒 Cart")],
        [KeyboardButton(text="📥 Downloads"), KeyboardButton(text="💳 Orders")],
        [KeyboardButton(text="👤 Profile"), KeyboardButton(text="⭐ Premium")],
        [KeyboardButton(text="🎁 Promo"), KeyboardButton(text="💬 Support")],
        [KeyboardButton(text="📢 News"), KeyboardButton(text="⚙️ Settings")],
        [KeyboardButton(text="❓ FAQ")],
    ]
    return ReplyKeyboardMarkup(keyboard=kb, resize_keyboard=True)


def back_keyboard() -> InlineKeyboardMarkup:
    """Inline 'back to menu' button."""
    return InlineKeyboardMarkup(inline_keyboard=[
        [InlineKeyboardButton(text="⬅️ Back", callback_data="menu:back")]
    ])
