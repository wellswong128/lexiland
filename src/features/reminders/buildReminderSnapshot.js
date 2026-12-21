import { getDailyMissionSummary } from "../rewards/rewardsEngine.js";
import { loadRewardState } from "../rewards/rewardsStore.js";
import { getLearningSnapshot } from "../../lib/learningActivity.js";
import { detectReminderTimezone, getDateKeyForTimezone } from "./reminderDate.js";

export function buildReminderSnapshot(words, locale = "zh-HK", options = {}) {
  const learningSnapshot = getLearningSnapshot(words);
  const rewardState = loadRewardState();
  const missionSummary = getDailyMissionSummary(rewardState);
  const missions = rewardState.dailyState?.missions ?? [];
  const timezone = options.timezone || detectReminderTimezone();
  const now = options.now || new Date();
  const pendingTaskLabels = learningSnapshot.dailyTasks.tasks
    .filter((task) => !task.done)
    .map((task) => task.id);

  return {
    dateKey: getDateKeyForTimezone(timezone, now),
    timezone,
    locale,
    streak: learningSnapshot.streak,
    hasCompletedLearningToday: missionSummary.streakSafeToday,
    dailyTasksCompleted: learningSnapshot.dailyTasks.completedCount,
    dailyTasksTotal: learningSnapshot.dailyTasks.totalCount,
    allDailyTasksDone: learningSnapshot.dailyTasks.allDone,
    missionsCompleted: missions.filter((mission) => mission.completed).length,
    missionsTotal: missions.length,
    streakSafeToday: missionSummary.streakSafeToday,
    pendingTaskLabels,
  };
}
