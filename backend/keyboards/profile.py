"""Profile inline keyboard."""
from aiogram.types import InlineKeyboardMarkup, InlineKeyboardButton


def profile_keyboard(is_developer: bool = False) -> InlineKeyboardMarkup:
    rows = [
        [InlineKeyboardButton(text="💰 Balance", callback_data="profile:balance")],
        [InlineKeyboardButton(text="📥 Downloads", callback_data="profile:downloads")],
        [InlineKeyboardButton(text="❤️ Favorites", callback_data="profile:favorites")],
        [InlineKeyboardButton(text="🎁 Daily Bonus", callback_data="profile:bonus")],
        [InlineKeyboardButton(text="🔗 Referral Link", callback_data="profile:referral")],
    ]
    if is_developer:
        rows.append([InlineKeyboardButton(text="🛠 Developer Panel", callback_data="dev:panel")])
    rows.append([InlineKeyboardButton(text="⬅️ Back", callback_data="menu:back")])
    return InlineKeyboardMarkup(inline_keyboard=rows)
