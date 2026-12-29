// "Try a sample trip" on the welcome page.
// Adds one invented trip next to the visitor's own events, then opens the dashboard.
const STORAGE_KEY = "wisebalance.v1.data";
const SELECTED_EVENT_KEY = "wisebalance.selectedEventId";
const SAMPLE_EVENT_ID = "evt_sample_trip";

function loadData() {
  let data = null;
  try {
    data = JSON.parse(localStorage.getItem(STORAGE_KEY) || localStorage.getItem("warikan.v1.data"));
  } catch {
    // Broken data: start with an empty list, like the other pages do
  }
  data = data || {};
  ["events", "members", "categories", "expenses", "expenseShares", "payments"].forEach((key) => {
    if (!Array.isArray(data[key])) {
      data[key] = [];
    }
  });
  data.schemaVersion = Number(data.schemaVersion) || 1;
  return data;
}

function daysAgo(days) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

function addSampleTrip(data) {
  const eventId = SAMPLE_EVENT_ID;
  const stamp = (days) => ({ createdAt: daysAgo(days), updatedAt: daysAgo(days) });

  data.events.push({ id: eventId, name: "Sample: Kyoto trip", collectorMemberId: null, ...stamp(3) });

  ["Aiko", "Ben", "Chen"].forEach((name) => {
    data.members.push({ id: `mem_sample_${name}`, eventId, name, isActive: true, ...stamp(3) });
  });
  ["Food", "Transport", "Stay", "Tickets", "Shopping", "Others"].forEach((name) => {
    data.categories.push({ id: `cat_sample_${name}`, eventId, name, ...stamp(3) });
  });

  // Dinner does not divide by three, so one person gets the leftover yen
  const expenses = [
    { key: "taxi", note: "Taxi", category: "Transport", paidBy: "Chen", days: 3, shares: { Aiko: 1200, Ben: 1200, Chen: 1200 } },
    { key: "hotel", note: "Hotel", category: "Stay", paidBy: "Ben", days: 2, shares: { Aiko: 8000, Ben: 8000, Chen: 8000 } },
    { key: "dinner", note: "Dinner", category: "Food", paidBy: "Aiko", days: 1, shares: { Aiko: 3334, Ben: 3333, Chen: 3333 } }
  ];
  expenses.forEach((item) => {
    const expenseId = `exp_sample_${item.key}`;
    data.expenses.push({
      id: expenseId,
      eventId,
      amountJPY: Object.values(item.shares).reduce((sum, share) => sum + share, 0),
      categoryId: `cat_sample_${item.category}`,
      paidByMemberId: `mem_sample_${item.paidBy}`,
      note: item.note,
      ...stamp(item.days)
    });
    Object.entries(item.shares).forEach(([name, shareJPY]) => {
      data.expenseShares.push({
        id: `shr_sample_${item.key}_${name}`,
        expenseId,
        memberId: `mem_sample_${name}`,
        shareJPY
      });
    });
  });

  // Chen has paid back a part
  data.payments.push({
    id: "pay_sample",
    eventId,
    fromMemberId: "mem_sample_Chen",
    toMemberId: "mem_sample_Ben",
    amountJPY: 5000,
    createdAt: daysAgo(0)
  });
}

document.querySelector("#sample-trip-btn").addEventListener("click", () => {
  const data = loadData();
  // Clicked before: open the same trip again, with any changes the visitor made
  if (!data.events.some((event) => event.id === SAMPLE_EVENT_ID)) {
    addSampleTrip(data);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }
  localStorage.setItem(SELECTED_EVENT_KEY, SAMPLE_EVENT_ID);
  window.location.href = "index.html";
});
