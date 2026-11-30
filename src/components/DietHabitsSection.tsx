import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Info,
  Plus,
  Utensils,
  ShieldAlert,
} from 'lucide-react';
import { DietHabitItem, ParentProfile } from '../types';
import { IMAGE_ASSETS } from '../data/initialData';

interface DietHabitsSectionProps {
  parent: ParentProfile;
  habits: DietHabitItem[];
  onToggleHabit: (id: string) => void;
  onAddHabit: (habit: DietHabitItem) => void;
}

export function DietHabitsSection({
  parent,
  habits,
  onToggleHabit,
  onAddHabit,
}: DietHabitsSectionProps) {
  const [mealTime, setMealTime] = useState<DietHabitItem['mealTime']>('Daily Swap');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [benefit, setBenefit] = useState('');
  const [imgFailed, setImgFailed] = useState(false);

  const completedCount = habits.filter((h) => h.completedToday).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddHabit({
      id: `diet-${Date.now()}`,
      mealTime,
      title: title.trim(),
      description:
        description.trim() ||
        'Gentle homestyle Indian meal choice aligned with parent’s daily comfort.',
      benefit: benefit.trim() || 'Supports gentle digestion & steady energy',
      completedToday: false,
      isCustom: true,
    });
    setTitle('');
    setDescription('');
    setBenefit('');
  };

  return (
    <div className="space-y-7">
      <div>
        <p className="text-sm font-medium text-[#0D6665]">
          Gentle Homestyle Nutrition · Tailored for {parent.name}
        </p>
        <h1 className="font-display text-3xl font-semibold text-[#142524]">
          Food &amp; Diet Habits
        </h1>
      </div>

      {/* Mandatory Clear Banner Disclaimer */}
      <div
        role="note"
        className="bg-[#FAF2E1] border border-[#E5CFA0] rounded-2xl p-5 flex items-start gap-3.5"
      >
        <Info className="w-5 h-5 text-[#8A5A10] shrink-0 mt-0.5" />
        <p className="text-sm leading-relaxed text-[#4E350B] font-medium">
          Wellness Suggestion Only — Not a medical prescription. Building small daily food habits
          helps avoid over-reliance on pills for minor issues.
        </p>
      </div>

      {/* Profile-Aware Guardrails & Meal Visual Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-[#E5DEC9] bg-[#EAE3D5] min-h-[240px]">
          {!imgFailed ? (
            <img
              src={IMAGE_ASSETS.dietMeal}
              alt="Gentle Indian senior-friendly meal with moong dal khichdi, steamed idli, bottle gourd curry, and spiced buttermilk"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
              <Utensils className="w-10 h-10 text-[#0D6665] mb-2" />
              <p className="font-display text-lg text-[#142524]">Wholesome Indian Meals</p>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 bg-white border border-[#E5DEC9] rounded-2xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-[#142524]">
                Personalised Around {parent.name}’s Health Records
              </h2>
              <span className="text-xs font-semibold text-[#0D6665] tabular-nums">
                {completedCount} / {habits.length} habits today
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
              <div className="bg-[#FBF8F3] border border-[#EAE2D1] rounded-xl p-4 space-y-1.5">
                <p className="text-xs font-semibold text-[#9A3828] flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                  <span>Allergies Excluded</span>
                </p>
                <p className="text-sm text-[#1E3331]">
                  {parent.allergies.length > 0 ? parent.allergies.join(', ') : 'None listed'}
                </p>
              </div>

              <div className="bg-[#FBF8F3] border border-[#EAE2D1] rounded-xl p-4 space-y-1.5">
                <p className="text-xs font-semibold text-[#8A5A10]">Foods to Avoid</p>
                <p className="text-sm text-[#1E3331]">
                  {parent.foodsToAvoid.length > 0
                    ? parent.foodsToAvoid.join(', ')
                    : 'No restrictions listed'}
                </p>
              </div>

              <div className="bg-[#FBF8F3] border border-[#EAE2D1] rounded-xl p-4 space-y-1.5">
                <p className="text-xs font-semibold text-[#0D6665]">Health Context</p>
                <p className="text-sm text-[#1E3331]">
                  {parent.medicalHistory.length > 0
                    ? parent.medicalHistory.join(', ')
                    : 'General senior wellness'}
                </p>
              </div>
            </div>
          </div>

          <p className="text-xs text-[#546A68] pt-3 border-t border-[#EFE9DC]">
            Every meal recommendation below automatically avoids{' '}
            <strong className="text-[#162625]">
              {parent.allergies[0] || 'listed allergens'}
            </strong>{' '}
            and minimizes excess sodium and deep-fried oils.
          </p>
        </div>
      </div>

      {/* Daily Indian Meals & Habit Swaps Checklist */}
      <section className="bg-white border border-[#E5DEC9] rounded-2xl p-6 space-y-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#142524]">
            Gentle Indian Meals &amp; Daily Habit Swaps
          </h2>
          <p className="text-sm text-[#4F6563]">
            Tap any habit below to mark it enjoyed today.
          </p>
        </div>

        <div className="divide-y divide-[#EFE9DC]">
          {habits.map((habit) => (
            <div
              key={habit.id}
              className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
            >
              <button
                type="button"
                onClick={() => onToggleHabit(habit.id)}
                className="flex items-start gap-3.5 text-left cursor-pointer flex-1"
              >
                {habit.completedToday ? (
                  <CheckCircle2 className="w-5 h-5 text-[#0E6A52] shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-5 h-5 text-[#ABA393] shrink-0 mt-0.5" />
                )}
                <div className="space-y-1">
                  <p className="text-xs font-medium text-[#5A706E]">
                    {habit.mealTime} · {habit.benefit}
                  </p>
                  <p
                    className={`text-base font-semibold ${
                      habit.completedToday
                        ? 'text-[#395552] line-through decoration-[#0E6A52]/40'
                        : 'text-[#142524]'
                    }`}
                  >
                    {habit.title}
                  </p>
                  <p className="text-sm text-[#485E5C] leading-relaxed">{habit.description}</p>
                </div>
              </button>
              <span
                className={`text-xs font-semibold shrink-0 self-start sm:self-center ${
                  habit.completedToday ? 'text-[#0E6A52]' : 'text-[#667876]'
                }`}
              >
                {habit.completedToday ? 'Completed today' : 'Tap to check off'}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Add Family Meal or Habit Swap */}
      <section className="bg-white border border-[#E5DEC9] rounded-2xl p-6 space-y-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#142524]">
            Add a Family Meal or Habit Swap
          </h2>
          <p className="text-sm text-[#4F6563]">
            Save favourite regional dishes your parent loves that fit their comfort needs.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-3">
            <label className="block text-xs font-semibold text-[#2A3F3D] mb-1.5">Category</label>
            <select
              value={mealTime}
              onChange={(e) => setMealTime(e.target.value as DietHabitItem['mealTime'])}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#FBF8F3] text-sm"
            >
              <option value="Morning">Morning</option>
              <option value="Lunch">Lunch</option>
              <option value="Evening Snack">Evening Snack</option>
              <option value="Dinner">Dinner</option>
              <option value="Daily Swap">Daily Swap</option>
            </select>
          </div>
          <div className="md:col-span-5">
            <label className="block text-xs font-semibold text-[#2A3F3D] mb-1.5">
              Dish or Habit Swap Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Ragi Malt with Cardamom instead of Biscuits"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#FBF8F3] text-sm"
            />
          </div>
          <div className="md:col-span-4">
            <label className="block text-xs font-semibold text-[#2A3F3D] mb-1.5">
              Gentle Wellness Benefit
            </label>
            <input
              type="text"
              value={benefit}
              onChange={(e) => setBenefit(e.target.value)}
              placeholder="e.g. Natural calcium & steady sugar"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#FBF8F3] text-sm"
            />
          </div>
          <div className="md:col-span-9">
            <label className="block text-xs font-semibold text-[#2A3F3D] mb-1.5">
              Preparation / Comfort Note
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Served warm at 4:30 PM with zero refined sugar"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#FBF8F3] text-sm"
            />
          </div>
          <div className="md:col-span-3 flex items-end">
            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-[#0D6665] hover:bg-[#094F4E] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Habit</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
