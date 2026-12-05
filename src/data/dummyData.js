// Fake data used by the static screens.
// Dates are built from today, so you always see all three statuses.

function daysFromNow(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

export const dummyUser = {
  id: "u1",
  name: "Ali Khan",
  email: "ali@example.com",
};

export const dummySettings = {
  reminderDays: 7,
  notificationsOn: true,
};

export const dummyItems = [
  {
    id: "1",
    name: "Yogurt",
    category: "food",
    expiryDate: daysFromNow(-3),
    quantity: 3,
    notes: "Fridge, middle shelf",
    addedOn: daysFromNow(-14),
  },
  {
    id: "2",
    name: "Cough Syrup",
    category: "medicine",
    expiryDate: daysFromNow(-1),
    quantity: 1,
    notes: "Finish the bottle",
    addedOn: daysFromNow(-60),
  },
  {
    id: "3",
    name: "Milk",
    category: "food",
    expiryDate: daysFromNow(0),
    quantity: 2,
    notes: "Fridge, top shelf",
    addedOn: daysFromNow(-6),
  },
  {
    id: "4",
    name: "Bread",
    category: "food",
    expiryDate: daysFromNow(2),
    quantity: 1,
    notes: "",
    addedOn: daysFromNow(-2),
  },
  {
    id: "5",
    name: "Eye Drops",
    category: "medicine",
    expiryDate: daysFromNow(6),
    quantity: 1,
    notes: "Use within 28 days of opening",
    addedOn: daysFromNow(-20),
  },
  {
    id: "6",
    name: "Paracetamol",
    category: "medicine",
    expiryDate: daysFromNow(120),
    quantity: 2,
    notes: "500mg",
    addedOn: daysFromNow(-30),
  },
  {
    id: "7",
    name: "Rice (5kg)",
    category: "food",
    expiryDate: daysFromNow(200),
    quantity: 1,
    notes: "Pantry",
    addedOn: daysFromNow(-10),
  },
  {
    id: "8",
    name: "Vitamin D",
    category: "medicine",
    expiryDate: daysFromNow(300),
    quantity: 1,
    notes: "1 tablet daily",
    addedOn: daysFromNow(-45),
  },
];
