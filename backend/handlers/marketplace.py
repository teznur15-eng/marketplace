"""Marketplace handler — browsing, search, categories, project cards."""
from __future__ import annotations

from aiogram import Router, F
from aiogram.types import Message, CallbackQuery
from aiogram.fsm.context import FSMContext
from aiogram.fsm.state import State, StatesGroup

from database import async_session_maker
from services.project_service import list_projects
from keyboards.marketplace import project_card_keyboard
from keyboards.pagination import pagination_keyboard

router = Router()


class SearchStates(StatesGroup):
    waiting_query = State()


@router.callback_query(F.data == "market:trending")
async def trending(callback: CallbackQuery):
    async with async_session_maker() as db:
        projects = await list_projects(db, sort="popular", limit=5)
    await _send_project_list(callback, projects, "🔥 Trending")
    await callback.answer()


@router.callback_query(F.data == "market:new")
async def new_projects(callback: CallbackQuery):
    async with async_session_maker() as db:
        projects = await list_projects(db, sort="new", limit=5)
    await _send_project_list(callback, projects, "🆕 New Projects")
    await callback.answer()


@router.callback_query(F.data == "market:price_low")
async def cheapest(callback: CallbackQuery):
    async with async_session_maker() as db:
        projects = await list_projects(db, sort="price_low", limit=5)
    await _send_project_list(callback, projects, "💰 Cheapest")
    await callback.answer()


@router.callback_query(F.data == "market:rating")
async def top_rated(callback: CallbackQuery):
    async with async_session_maker() as db:
        projects = await list_projects(db, sort="rating", limit=5)
    await _send_project_list(callback, projects, "⭐ Top Rated")
    await callback.answer()


@router.callback_query(F.data == "market:discount")
async def discounts(callback: CallbackQuery):
    async with async_session_maker() as db:
        projects = await list_projects(db, sort="discount", limit=5)
    await _send_project_list(callback, projects, "🏷 Discounted")
    await callback.answer()


@router.callback_query(F.data == "market:search")
async def search_start(callback: CallbackQuery, state: FSMContext):
    await callback.message.answer("🔍 Send me a search query:")
    await state.set_state(SearchStates.waiting_query)
    await callback.answer()


@router.message(SearchStates.waiting_query)
async def search_query(message: Message, state: FSMContext):
    query = message.text
    async with async_session_maker() as db:
        projects = await list_projects(db, search=query, limit=10)
    await state.clear()
    if not projects:
        await message.answer(f"No results for '{query}'.")
        return
    await _send_project_list(message, projects, f"🔍 Results for '{query}'")


@router.message(F.text == "🔍 Search")
async def search_button(message: Message, state: FSMContext):
    await message.answer("🔍 Send me a search query:")
    await state.set_state(SearchStates.waiting_query)


@router.message(F.text == "📦 Categories")
async def categories_button(message: Message):
    from sqlalchemy import select
    from models.category import Category
    async with async_session_maker() as db:
        result = await db.execute(
            select(Category).where(Category.is_active == True).order_by(Category.sort_order)
        )
        cats = result.scalars().all()
    if not cats:
        await message.answer("No categories yet.")
        return
    from aiogram.types import InlineKeyboardMarkup, InlineKeyboardButton
    kb = InlineKeyboardMarkup(inline_keyboard=[
        [InlineKeyboardButton(text=f"{c.icon or '📁'} {c.name}", callback_data=f"cat:{c.id}")]
        for c in cats
    ])
    await message.answer("📦 Categories:", reply_markup=kb)


async def _send_project_list(target, projects, title: str) -> None:
    """Send a list of project cards."""
    if not projects:
        await target.message.answer("No projects found." if hasattr(target, "message") else "No projects found.")
        return

    send = target.message.answer if hasattr(target, "message") else target.answer
    await send(f"<b>{title}</b>\n\nFound {len(projects)} projects:")
    for p in projects:
        price_text = "FREE" if p.price == 0 else f"${p.price / 100:.2f}"
        if p.discount_percent > 0:
            price_text = f"~~${p.price/100:.2f}~~ → ${p.discounted_price/100:.2f} (-{p.discount_percent}%)"
        text = (
            f"📦 <b>{p.name}</b>\n"
            f"{p.short_description}\n"
            f"💰 {price_text}  |  ⭐ {p.rating_avg} ({p.rating_count})  |  📥 {p.sales_count}\n"
            f"🛠 {p.technologies or 'N/A'}"
        )
        await send(text, reply_markup=project_card_keyboard(p.id, p.price))
