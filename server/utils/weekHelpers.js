/**
 * Week/Year calculation helpers for check-in periods.
 * 
 * WHY? Check-ins are grouped by week, not exact timestamps.
 * This prevents timing-based de-anonymization:
 *   - Bad:  "Someone submitted at 2:34 AM" → easy to guess who
 *   - Good: "5 people submitted in Week 10" → anonymous!
 */

function getWeekNumber(date = new Date()) {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    const weekNumber = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
    return weekNumber;
}

function getYearNumber(date = new Date()) {
    return date.getFullYear();
}

function getCurrentPeriod(frequency = 'WEEKLY') {
    const now = new Date();
    if (frequency === 'DAILY') {
        return {
            period: now.toISOString().split('T')[0],
            weekNumber: getWeekNumber(now),
            yearNumber: getYearNumber(now)
        };
    }
    return {
        period: `${getYearNumber(now)}-W${getWeekNumber(now)}`,
        weekNumber: getWeekNumber(now),
        yearNumber: getYearNumber(now)
    };
}

module.exports = { getWeekNumber, getYearNumber, getCurrentPeriod };
