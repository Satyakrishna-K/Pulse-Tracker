Technical Directive:

Data Model: Create a robust React state that manages an array of habits. Each habit object must support: id, name, current_streak, max_streak, checked_status, and an optional reward_contract object.

Auto-Reset Logic: Implement a function that runs on component mount. It must calculate the difference between the current date and the stored last_date. For every day missed:

Check the global grace_day_balance. If > 0, use a token to save the streak.

If 0, reset the habit's current_streak to 0.

The "14-Day Reward": Program the logic to automatically grant +1 Grace Day (Heart icon) whenever any individual habit reaches a multiple of 14 days.

UI Execution:

Use a Dark Mode aesthetic (Slate-900/800).

Create a clean, vertical dashboard where habits are the primary focus.

Use Lucide-React for icons: Flame (Streak), Trophy (PB), Heart (Grace).

Add a [+] button that opens a modal for new habits. Include an optional section for users to define a "Reward Prize" and a "Target Streak."

Global XP Vault: Create a secondary view (accessible via a Trophy icon in the header) that lists overall milestones (e.g., "Triple Threat: 3 habits for 30 days"). Allow the user to edit the prize text for these milestones.

Testing Protocol: Include a hidden or accessible "Dev Mode" button that allows me to "Simulate 24 Hours Passing" to verify the Grace Day and Reset logic.