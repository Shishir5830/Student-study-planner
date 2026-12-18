import type { StudyTask, Subject } from "./types";
import { formatDate, formatTime, offsetDate, todayStr } from "./utils";

const TIPS = [
  "Try the Pomodoro technique: study in focus for 25 minutes, then take a 5-minute break. After 4 rounds, take a longer break.",
  "Active recall works better than re-reading: close your book and try to write down everything you remember, then check.",
  "Spaced repetition: review a topic after 1 day, then 3 days, then a week — you'll remember it much longer.",
  "Teach what you learn: explain the topic out loud like you're teaching a friend. If you get stuck, that's your weak point.",
  "Study in short, timed sessions and tick off each task here — small completed tasks keep motivation high.",
  "Start with the hardest subject first when your energy is highest, then move to easier revision.",
];

function pick(bn: boolean, en: string, bnText: string) {
  return bn ? bnText : en;
}

function taskLine(t: StudyTask, subjects: Subject[]) {
  const subject = subjects.find((s) => s.id === t.subject_id);
  return `• ${formatTime(t.start_time)}–${formatTime(t.end_time)} — ${t.title}${subject ? ` (${subject.name})` : ""} ${t.completed ? "✓ done" : "• pending"}`;
}

function sortTasks(tasks: StudyTask[]) {
  return [...tasks].sort((a, b) => `${a.date}${a.start_time}`.localeCompare(`${b.date}${b.start_time}`));
}

export function welcomeMessage(subjects: Subject[], tasks: StudyTask[]): string {
  const today = tasks.filter((t) => t.date === todayStr());
  const pending = tasks.filter((t) => !t.completed).length;
  return [
    "Hi! I'm your Study Assistant 📚 Ask me about your study plan.",
    today.length
      ? `You have ${today.length} task${today.length === 1 ? "" : "s"} today and ${pending} pending in total.`
      : "You have nothing scheduled for today yet — want a tip to get started?",
    "Try: “What should I study today?”, “Show my progress”, or type a subject name like “Mathematics”.",
  ].join("\n");
}

export function replyFor(raw: string, subjects: Subject[], tasks: StudyTask[]): string {
  const msg = raw.trim().toLowerCase();
  const bn = /\b(ajke|aj|koyta|baki|porashona|porasuna|ki korbo|ache|dao|hobe|kemon|amar|tumi)\b/.test(msg);
  const today = todayStr();
  const tomorrow = offsetDate(1);
  const completed = tasks.filter((t) => t.completed).length;
  const pendingTasks = sortTasks(tasks.filter((t) => !t.completed));
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  // Greeting
  if (/\b(hi|hello|hey|assalamu|salam|hallo)\b/.test(msg)) {
    return pick(bn,
      "Hello! 👋 Great to see you. Ask me “what should I study today?”, “show my progress”, or type a subject name for its tasks.",
      "Hello! 👋 Kemon acho? Amake jigesh koro — “ajke ki porbo?”, “amar progress koto?”, othoba subject-er naam likho.");
  }

  // Thanks / bye
  if (/thank|dhonnobad|bye|allah hafiz/.test(msg)) {
    return pick(bn,
      "You're welcome! Keep studying little by little — you'll get there. 💪",
      "Shorir er jotno nio, pore abar eso. Keep studying! 💪");
  }

  // Today
  if (/today|ajke|aj ki|today'?s|what should i study|ki porbo|ki korbo/.test(msg)) {
    const list = sortTasks(tasks.filter((t) => t.date === today));
    if (!list.length) {
      return pick(bn,
        "Nothing scheduled for today yet. Go to the Study Schedule page and add one task — even 25 minutes counts!",
        "Ajke ekhono kono task nai. Study Schedule page-e giye ekta task add koro — 25 minute porleo hobe!");
    }
    return pick(bn,
      `Today you have ${list.length} task${list.length === 1 ? "" : "s"}:\n${list.map((t) => taskLine(t, subjects)).join("\n")}${pendingTasks.length ? "\nStart with the first pending one!" : "\nAll done — great work!"}`,
      `Ajke tomar ${list.length} ta task ache:\n${list.map((t) => taskLine(t, subjects)).join("\n")}\nProthom pending task diye shuru koro!`);
  }

  // Tomorrow
  if (/tomorrow|kalke|next day/.test(msg)) {
    const list = sortTasks(tasks.filter((t) => t.date === tomorrow));
    return list.length
      ? `Tomorrow (${formatDate(tomorrow)}) you have:\n${list.map((t) => taskLine(t, subjects)).join("\n")}`
      : pick(bn,
          `Nothing planned for tomorrow (${formatDate(tomorrow)}). Add a task from the Study Schedule page!`,
          `Kalke (${formatDate(tomorrow)}) kono task nai. Schedule page-e ekta add kore nao!`);
  }

  // Progress
  if (/progress|complete|completed|kemon cholche|performance|score/.test(msg)) {
    const mood = progress === 100 && tasks.length ? "Perfect score — everything is done! 🏆"
      : progress >= 50 ? "Great progress, keep it going! 🔥"
      : tasks.length ? "Every small step counts — pick one pending task and finish it today. 💪"
      : "Add your first task and we'll track your progress here.";
    return pick(bn,
      `Your progress: ${progress}% — ${completed} of ${tasks.length} tasks completed, ${tasks.length - completed} pending.\n${mood}`,
      `Tomar progress: ${progress}% (${completed}/${tasks.length} task complete, ${tasks.length - completed} ta baki).\n${mood}`);
  }

  // Pending / remaining
  if (/pending|remaining|baki|left|koyta|how many/.test(msg)) {
    if (!pendingTasks.length) return pick(bn, "All tasks are done. 🎉 Nothing pending!", "Sob task complete! 🎉 Kichui baki nai.");
    return pick(bn,
      `You have ${pendingTasks.length} pending task${pendingTasks.length === 1 ? "" : "s"}. Up next:\n${pendingTasks.slice(0, 3).map((t) => `${formatDate(t.date)} — ${taskLine(t, subjects)}`).join("\n")}`,
      `Tomar ${pendingTasks.length} ta task baki ache. Next gulo:\n${pendingTasks.slice(0, 3).map((t) => `${formatDate(t.date)} — ${taskLine(t, subjects)}`).join("\n")}`);
  }

  // Specific subject mentioned
  const subject = subjects.find((s) => {
    const name = s.name.toLowerCase();
    return msg.includes(name) || (name.split(" ")[0].length > 3 && msg.includes(name.split(" ")[0]));
  });
  if (subject) {
    const list = sortTasks(tasks.filter((t) => t.subject_id === subject.id));
    const pend = list.filter((t) => !t.completed);
    if (!list.length) {
      return pick(bn,
        `No tasks for ${subject.name} yet. Add one from the Study Schedule page by selecting ${subject.name}.`,
        `${subject.name} er kono task ekhono nai. Study Schedule page-e ${subject.name} select kore ekta add koro!`);
    }
    return pick(bn,
      `${subject.name}: ${list.length} task${list.length === 1 ? "" : "s"}, ${pend.length} pending.\n${list.slice(0, 5).map((t) => `${formatDate(t.date)} — ${taskLine(t, subjects)}`).join("\n")}`,
      `${subject.name}: ${list.length} ta task, ${pend.length} ta baki ache.\n${list.slice(0, 5).map((t) => `${formatDate(t.date)} — ${taskLine(t, subjects)}`).join("\n")}`);
  }

  // Subjects list
  if (/subject|subjects/.test(msg)) {
    if (!subjects.length) return "You haven't added any subjects yet. Click “Add subject” on the Subjects page to create your first one.";
    return `Your subjects:\n${subjects.map((s) => `• ${s.name}${s.description ? ` — ${s.description}` : ""}`).join("\n")}\nType a subject name (like “${subjects[0].name}”) and I'll show its tasks.`;
  }

  // Study tip
  if (/tip|technique|trick|focus|concentrat|pomodoro|remember|mon diye|mone rakh/.test(msg)) {
    const tip = TIPS[Math.floor(Math.random() * TIPS.length)];
    return pick(bn, `💡 Study tip: ${tip}`, `💡 Study tip: ${tip}`);
  }

  // Motivation / tired
  if (/tired|motivat|give up|hard|difficult|boring|mon kharap|parchi na|klanto/.test(msg)) {
    return pick(bn,
      "It's okay to feel tired sometimes. Take a short break, drink some water, then study for just 25 minutes. Small steps every day will change everything — you can do it! 💪",
      "Majhe majhe klanto lagata normal. Ekta chhoto break nao, pani khao, tarpor matro 25 minute poro. Protidin olpo olpo korlei onek dur egiye jaba! 💪");
  }

  // How to add subject/task
  if (/add|create|new task|new subject|kivabe/.test(msg)) {
    return "To add a subject: go to Subjects → “Add subject”. To add a study task: go to Study Schedule → “Add study task”, then pick the subject, date and times. You can also use the Dashboard's “Add study task” button.";
  }

  // Date / day
  if (/what.*day|date|tarikh|ki bar/.test(msg)) {
    return `Today is ${formatDate(today)} (${new Date().toLocaleDateString(undefined, { weekday: "long" })}).`;
  }

  // Fallback
  return pick(bn,
    "Hmm, eta niye ami sure na. 😅 Ami eigula bolte pari: ajker task (ki porbo?), kalke ki ache, amar progress, koyta baki, ekta subject-er naam, ba “tip dao”.",
    "Hmm, I'm not sure about that one. 😅 I can help with: today's tasks, tomorrow's plan, your progress, pending tasks, a subject's tasks, or a study tip. Try asking one of those!");
}
