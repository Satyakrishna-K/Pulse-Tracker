Project Name: Pulse Habit & Reward Engine

Version: 1.0.0

Tech Stack: React, Tailwind CSS, Lucide-React Icons, LocalStorage.

1. Core Architecture
Single Page Application (SPA): High-speed, dashboard-centric UI.

Temporal Logic: A "Midnight Watcher" script that compares the current system date to the lastOpenedDate.

The Safety Net: A global grace_day_balance that increments every 14 days of consistency across any habit.

Data Persistence: All state (Habits, Streaks, Rewards, Grace Days) must be synced to localStorage.

2. UI/UX Hierarchy
The Vital Header: Shows Date, Total Grace Days (Hearts), and a Trophy icon for the Global XP Vault.

The Active Ledger: A table/list view showing:

Habit Name + Checkbox.

Dynamic Progress Bar (if a reward is linked).

Current Streak (🔥) vs. Personal Best (🏆).

The Multi-State Modal: A [+] button that allows for a "Standard Habit" or a "Habit + Reward Contract."

3. Feature Logic Gates
Earn Grace Day: if (streak % 14 === 0 && streak > 0) { grace_days++ }.

Streak Protection: If habit is unchecked at midnight AND grace_days > 0, maintain streak and decrement grace_days.

Reward Unlock: If current_streak === reward_target, trigger visual "Unlocked" state.