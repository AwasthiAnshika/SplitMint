const express = require("express");
const Group = require("../models/Group");
const protect = require("../middlewares/authMiddleware");

const router = express.Router();

// CREATE GROUP
router.post("/", protect, async (req, res) => {
  try {
    const group = await Group.create({
      name: req.body.name,
      owner: req.user.id,
      participants: [],
    });

    res.status(201).json(group);
  } catch {
    res.status(500).json({ msg: "Server error" });
  }
});

// GET USER GROUPS
router.get("/", protect, async (req, res) => {
  const groups = await Group.find({ owner: req.user.id });
  res.json(groups);
});

// GET SINGLE GROUP
router.get("/:groupId", protect, async (req, res) => {
  try {
    const group = await Group.findOne({
      _id: req.params.groupId,
      owner: req.user.id,
    });

    if (!group) return res.status(404).json({ msg: "Group not found" });

    res.json(group);
  } catch {
    res.status(500).json({ msg: "Server error" });
  }
});

// ADD PARTICIPANT TO GROUP
router.post("/:groupId/participants", protect, async (req, res) => {
  try {
    const { name, color } = req.body;

    const group = await Group.findOne({
      _id: req.params.groupId,
      owner: req.user.id,
    });

    if (!group)
      return res.status(404).json({ msg: "Group not found" });

    group.participants.push({ name, color });
    await group.save();

    res.json(group);
  } catch {
    res.status(500).json({ msg: "Server error" });
  }
});

// UPDATE PARTICIPANT NAME
router.put("/:groupId/participants/:idx", protect, async (req, res) => {
  try {
    const { name } = req.body;

    const group = await Group.findOne({
      _id: req.params.groupId,
      owner: req.user.id,
    });

    if (!group) return res.status(404).json({ msg: "Group not found" });

    group.participants[req.params.idx].name = name;
    await group.save();

    res.json(group);
  } catch {
    res.status(500).json({ msg: "Server error" });
  }
});

// REMOVE PARTICIPANT
router.delete("/:groupId/participants/:idx", protect, async (req, res) => {
  try {
    const group = await Group.findOne({
      _id: req.params.groupId,
      owner: req.user.id,
    });

    if (!group) return res.status(404).json({ msg: "Group not found" });

    group.participants.splice(req.params.idx, 1);
    await group.save();

    res.json(group);
  } catch {
    res.status(500).json({ msg: "Server error" });
  }
});


// ADD EXPENSE TO GROUP
router.post("/:groupId/expenses", protect, async (req, res) => {
  try {
    const { description, amount, paidBy, split, splitAmong } = req.body;

    const group = await Group.findOne({
      _id: req.params.groupId,
      owner: req.user.id,
    });

    if (!group) return res.status(404).json({ msg: "Group not found" });

    group.expenses.push({
      description,
      amount,
      paidBy,
      split,
      splitAmong,
    });
    await group.save();

    res.json(group);
  } catch {
    res.status(500).json({ msg: "Server error" });
  }
});

// UPDATE GROUP NAME
router.put("/:groupId", protect, async (req, res) => {
  try {
    const { name } = req.body;

    const group = await Group.findOneAndUpdate(
      { _id: req.params.groupId, owner: req.user.id },
      { name },
      { new: true }
    );

    if (!group) {
      return res.status(404).json({ msg: "Group not found" });
    }

    res.json(group);
  } catch {
    res.status(500).json({ msg: "Server error" });
  }
});


// DELETE GROUP
router.delete("/:groupId", protect, async (req, res) => {
  try {
    const group = await Group.findOneAndDelete({
      _id: req.params.groupId,
      owner: req.user.id,
    });

    if (!group) return res.status(404).json({ msg: "Group not found" });

    res.json({ msg: "Group deleted successfully" });
  } catch {
    res.status(500).json({ msg: "Server error" });
  }
});

// SETTLE PAYMENT - Mark expenses as settled
router.post("/:groupId/settle", protect, async (req, res) => {
  try {
    const { from, to, amount } = req.body;

    const group = await Group.findOne({
      _id: req.params.groupId,
      owner: req.user.id,
    });

    if (!group) return res.status(404).json({ msg: "Group not found" });

    // Mark relevant expenses as settled
    // This marks all expenses where the settlement participants are involved
    group.expenses.forEach((expense) => {
      const isRelevant = 
        (expense.paidBy === to && expense.splitAmong.includes(from)) ||
        (expense.paidBy === from && expense.splitAmong.includes(to));
      
      if (isRelevant && !expense.settled) {
        expense.settled = true;
      }
    });

    await group.save();
    res.json(group);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;
