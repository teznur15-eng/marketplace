"""Profile handler — balance, downloads, favorites, referral, daily bonus."""
from __future__ import annotations

from aiogram import Router, F
from aiogram.types import Message, CallbackQuery

from config.settings import settings
from database import async_session_maker
from services.user_service import get_user_by_telegram_id, claim_daily_bonus
from keyboards.profile import profile_keyboard

router = Router()


@router.callback_query(F.data == "profile:me")
async def profile_me(callback: CallbackQuery):
    async with async_session_maker() as db:
        user = await get_user_by_telegram_id(db, callback.from_user.id)
    if not user:
        await callback.answer("User not found. Send /start first.")
        return
    text = (
        f"👤 <b>{user.full_name or 'User'}</b>\n\n"
        f"💰 Balance: ${user.balance / 100:.2f}\n"
        f"⭐ Verified: {'Yes' if user.is_verified_developer else 'No'}\n"
        f"🔗 Referral code: <code>{user.referral_code}</code>\n"
        f"👥 Role: {user.role.value}\n"
    )
    await callback.message.edit_text(text, reply_markup=profile_keyboard(is_developer=user.role.value == "developer"))
    await callback.answer()


@router.callback_query(F.data == "profile:balance")
async def profile_balance(callback: CallbackQuery):
    async with async_session_maker() as db:
        user = await get_user_by_telegram_id(db, callback.from_user.id)
    if user:
        await callback.answer(f"Balance: ${user.balance / 100:.2f}", show_alert=True)
    else:
        await callback.answer("User not found.")


@router.callback_query(F.data == "profile:bonus")
async def daily_bonus(callback: CallbackQuery):
    async with async_session_maker() as db:
        user = await get_user_by_telegram_id(db, callback.from_user.id)
        if not user:
            await callback.answer("User not found.")
            return
        amount = await claim_daily_bonus(db, user.id)
    if amount > 0:
        await callback.answer(f"🎁 You got ${amount / 100:.2f}!", show_alert=True)
    else:
        await callback.answer("You already claimed today's bonus.", show_alert=True)


@router.callback_query(F.data == "profile:referral")
async def referral_link(callback: CallbackQuery):
    async with async_session_maker() as db:
        user = await get_user_by_telegram_id(db, callback.from_user.id)
    if not user:
        await callback.answer("User not found.")
        return
    link = f"https://t.me/{settings.bot_username}?start=ref_{user.referral_code}"
    await callback.message.answer(f"🔗 Your referral link:\n<code>{link}</code>")
    await callback.answer()


@router.callback_query(F.data == "profile:downloads")
async def profile_downloads(callback: CallbackQuery):
    from sqlalchemy import select
    from models.download import Download
    async with async_session_maker() as db:
        user = await get_user_by_telegram_id(db, callback.from_user.id)
        if not user:
            await callback.answer("User not found.")
            return
        result = await db.execute(
            select(Download).where(Download.user_id == user.id).order_by(Download.created_at.desc()).limit(10)
        )
        downloads = result.scalars().all()
    if not downloads:
        await callback.answer("No downloads yet.", show_alert=True)
        return
    text = "📥 <b>Your Downloads</b>\n\n"
    for d in downloads:
        text += f"• Project: <code>{d.project_id[:8]}</code> — {d.created_at.strftime('%Y-%m-%d')}\n"
    await callback.message.answer(text)
    await callback.answer()


@router.callback_query(F.data == "profile:favorites")
async def profile_favorites(callback: CallbackQuery):
    from sqlalchemy import select
    from models.favorite import Favorite
    async with async_session_maker() as db:
        user = await get_user_by_telegram_id(db, callback.from_user.id)
        if not user:
            await callback.answer("User not found.")
            return
        result = await db.execute(
            select(Favorite).where(Favorite.user_id == user.id).order_by(Favorite.created_at.desc()).limit(10)
        )
        favs = result.scalars().all()
    if not favs:
        await callback.answer("No favorites yet.", show_alert=True)
        return
    text = "❤️ <b>Your Favorites</b>\n\n"
    for f in favs:
        text += f"• <code>{f.project_id[:8]}</code>\n"
    await callback.message.answer(text)
    await callback.answer()
