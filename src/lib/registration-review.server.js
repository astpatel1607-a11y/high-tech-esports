export async function registrationPatch(db, registration, data) {
  if (data.action === "reject") return { status: "rejected", admin_note: "Rejected by admin" };
  if (data.action === "assign_slot" && !["pending", "approved"].includes(registration.status)) throw new Error("Only active registrations can be assigned a slot.");
  if (data.action === "approve" && Number(registration.entry_fee) > 0 && registration.payment_status !== "approved") throw new Error("Verify this team's payment before approving registration.");
  const tournament = await db.entities.Tournament.get(registration.tournament_id);
  const { items } = await db.entities.Registration.filter({ tournament_id: tournament.id, status: { $in: ["pending", "approved"] }, id: { $ne: registration.id } }, { limit: 200 });
  const capacity = Number(tournament.total_slots);
  if (capacity < 1 || items.length >= capacity) throw new Error("This tournament has no available slots.");
  const occupied = new Set(items.map((row) => Number(row.slot_number)).filter(Boolean));
  let slot = Number(data.slotNumber || registration.slot_number || 0);
  if (!slot && data.action === "approve") { slot = 1; while (occupied.has(slot)) slot += 1; }
  if (!slot || slot > capacity) throw new Error(`Choose a slot from 1 to ${capacity}.`);
  if (occupied.has(slot)) throw new Error(`Slot ${slot} is already taken. Assign an available slot.`);
  return { slot_number: slot, ...(data.action === "approve" ? { status: "approved", admin_note: "" } : {}) };
}