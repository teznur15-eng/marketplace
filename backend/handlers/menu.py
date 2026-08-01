"""Menu handler — main menu navigation."""
from __future__ import annotations

from aiogram import Router, F
from aiogram.types import Message, CallbackQuery

from keyboards.main import main_menu_keyboard
from keyboards.marketplace import marketplace_keyboard
from keyboards.profile import profile_keyboard

router = Router()


@router.message(F.text == "🏠 Home")
async def home(message: Message):
    await message.answer(
        "🏠 <b>Home</b>\n\nWelcome to ScriptHub! Choose an option from the menu below.",
        reply_markup=main_menu_keyboard(),
    )


@router.message(F.text == "🛍 Marketplace")
async def marketplace(message: Message):
    await message.answer(
        "🛍 <b>Marketplace</b>\n\nBrowse and discover source code projects:",
        reply_markup=marketplace_keyboard(),
    )


@router.message(F.text == "👤 Profile")
async def profile(message: Message):
    await message.answer("👤 <b>Profile</b>", reply_markup=profile_keyboard())


@router.message(F.text == "❓ FAQ")
async def faq(message: Message):
    text = (
        "<b>❓ FAQ</b>\n\n"
        "<b>How do I buy code?</b>\n"
        "Browse the marketplace, select a project, and tap Buy.\n\n"
        "<b>How do I sell code?</b>\n"
        "Become a developer in your profile, then add a project.\n\n"
        "<b>What payment methods?</b>\n"
        "Card, crypto, and account balance.\n\n"
        "<b>Can I get a refund?</b>\n"
        "Contact support within 24h of purchase."
    )
    await message.answer(text)


@router.message(F.text == "⚙️ Settings")
async def settings(message: Message):
    await message.answer("⚙️ Settings — language and notifications coming soon.")


@router.message(F.text == "📢 News")
async def news(message: Message):
    await message.answer("📢 No news yet. Stay tuned!")


@router.callback_query(F.data == "menu:back")
async def back_to_menu(callback: CallbackQuery):
    await callback.message.edit_text("🏠 Main menu", reply_markup=None)
    await callback.message.answer("Choose:", reply_markup=main_menu_keyboard())
    await callback.answer()
