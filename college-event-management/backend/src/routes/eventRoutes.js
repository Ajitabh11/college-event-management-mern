import { Router } from "express";
import Event from "../models/Event.js";
import Registration from "../models/Registration.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();

router.get("/", async (_req, res) => {
  const events = await Event.find().sort({ date: 1 });
  res.json({ events });
});

router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const { title, description, date, venue, capacity } = req.body;
    if (!title || !description || !date || !venue) {
      return res.status(400).json({ message: "Please fill all required fields" });
    }
    const event = await Event.create({
      title, description, date, venue,
      capacity: Number(capacity) || 100,
      createdBy: req.user.id
    });
    res.status(201).json({ message: "Event created", event });
  } catch {
    res.status(500).json({ message: "Could not create event" });
  }
});


router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const { title, description, date, venue, capacity } = req.body;

    if (!title || !description || !date || !venue) {
      return res.status(400).json({
        message: "Please fill all required fields"
      });
    }

    const event = await Event.findByIdAndUpdate(
      req.params.id,
      {
        title,
        description,
        date,
        venue,
        capacity: Number(capacity) || 100
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!event) {
      return res.status(404).json({
        message: "Event not found"
      });
    }

    res.json({
      message: "Event updated successfully",
      event
    });

  } catch (error) {
    console.error("Update Event Error:", error);

    res.status(500).json({
      message: "Could not update event"
    });
  }
});


router.delete("/:id", protect, adminOnly, async (req, res) => {
  const event = await Event.findByIdAndDelete(req.params.id);
  if (!event) return res.status(404).json({ message: "Event not found" });
  await Registration.deleteMany({ event: event._id });
  res.json({ message: "Event deleted" });
});

router.post("/:id/register", protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    const count = await Registration.countDocuments({ event: event._id });
    if (count >= event.capacity) return res.status(400).json({ message: "Event is full" });

    await Registration.create({ event: event._id, student: req.user.id });
    res.status(201).json({ message: `Successfully registered for ${event.title}` });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "You are already registered" });
    res.status(500).json({ message: "Could not complete registration" });
  }
});


// Admin: Get all student registrations
router.get("/admin/registrations", protect, adminOnly, async (req, res) => {
  try {
    const registrations = await Registration.find()
      .populate("student", "name email")
      .populate("event", "title date venue")
      .sort({ createdAt: -1 });

    res.json({
      message: "Registrations fetched successfully",
      registrations
    });

  } catch (error) {
    console.error("Fetch Registrations Error:", error);

    res.status(500).json({
      message: "Could not fetch registrations"
    });
  }
});

// Admin: Cancel any student registration
router.delete("/admin/registrations/:id", protect, adminOnly, async (req, res) => {
  try {
    const registration = await Registration.findByIdAndDelete(req.params.id);

    if (!registration) {
      return res.status(404).json({
        message: "Registration not found"
      });
    }

    res.json({
      message: "Registration cancelled successfully"
    });

  } catch (error) {
    console.error("Delete Registration Error:", error);

    res.status(500).json({
      message: "Could not cancel registration"
    });
  }
});


router.get("/my/registrations", protect, async (req, res) => {
  const registrations = await Registration.find({ student: req.user.id }).populate("event");
  res.json({ registrations });
});

router.delete("/my/registrations/:id", protect, async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({
        message: "Only students can cancel registrations"
      });
    }

    const registration = await Registration.findOne({
      _id: req.params.id,
      student: req.user.id
    });

    if (!registration) {
      return res.status(404).json({
        message: "Registration not found"
      });
    }

    await Registration.findByIdAndDelete(registration._id);

    res.json({
      message: "Registration cancelled successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

export default router;
