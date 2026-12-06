
const express = require("express");
const router = express.Router();

const Application = require("../models/Application");
const Hostel = require("../models/Hostel");
const Room = require("../models/Room");
const Bed = require("../models/Bed");
const Student = require("../models/Student");
const Notification = require("../models/Notification");
const FriendRequest = require("../models/FriendRequest");

const { calculateCompatibility } = require("../utils/roommateMatching");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// Prevent overlapping allocation runs in the same server process.
let allocationRunInProgress = false;


// Release a reserved bed.
async function releaseBed(bed, application) {
  await Bed.updateOne(
    {
      _id: bed._id,
      isOccupied: true,
      "occupiedBy.rollNumber": application.studentRollNumber
    },
    {
      $set: { isOccupied: false },
      $unset: { occupiedBy: 1 }
    }
  );
}


// Clear the room gender only when the room has no occupied beds.
async function clearRoomGenderIfEmpty(roomId, gender) {
  const occupiedBeds = await Bed.countDocuments({
    roomId,
    isOccupied: true
  });

  if (occupiedBeds === 0) {
    await Room.updateOne(
      {
        _id: roomId,
        occupancyGender: gender
      },
      {
        $set: { occupancyGender: null }
      }
    );
  }
}


// Restore completed allocation steps if allocation fails.
async function rollbackAllocation({
  bed,
  room,
  hostel,
  application,
  roomCountUpdated,
  hostelCountUpdated
}) {
  if (hostelCountUpdated) {
    await Hostel.updateOne(
      { _id: hostel._id },
      { $inc: { availableCapacity: 1 } }
    );
  }

  if (roomCountUpdated) {
    await Room.updateOne(
      { _id: room._id },
      { $inc: { availableBeds: 1 } }
    );
  }

  if (bed) {
    await releaseBed(bed, application);
  }

  await clearRoomGenderIfEmpty(
    room._id,
    application.gender
  );
}


// GET /api/allocations/simulate
// Preview smart allocation capacity, eligible count, and waitlist projection without mutating DB.
router.get("/simulate", adminMiddleware, async (req, res) => {
  try {
    const appFilter = { status: { $in: ["SUBMITTED", "UNDER_REVIEW", "WAITLISTED"] } };
    if (req.admin?.scopeGender) appFilter.gender = req.admin.scopeGender;

    const hostelFilter = {};
    if (req.admin?.scopeGender) hostelFilter.genderAllowed = req.admin.scopeGender;

    const [pendingApps, hostels] = await Promise.all([
      Application.find(appFilter).lean(),
      Hostel.find(hostelFilter).lean(),
    ]);

    const hostelIds = hostels.map((h) => h._id);
    const availableRooms = await Room.find({
      hostelId: { $in: hostelIds },
      availableBeds: { $gt: 0 },
      isUnderMaintenance: { $ne: true },
      isBlocked: { $ne: true },
    }).lean();

    const totalAvailableBeds = availableRooms.reduce((sum, r) => sum + (r.availableBeds || 0), 0);
    const totalApplications = pendingApps.length;
    const eligibleForAllocation = Math.min(totalApplications, totalAvailableBeds);
    const waitlisted = Math.max(0, totalApplications - totalAvailableBeds);

    const byHostel = hostels.map((h) => {
      const hRooms = availableRooms.filter((r) => String(r.hostelId) === String(h._id));
      const freeBeds = hRooms.reduce((s, r) => s + (r.availableBeds || 0), 0);
      const demand = pendingApps.filter((a) => (a.preferences?.[0]?.hostelCode || "").toUpperCase().replace(/-/g, "") === h.code.toUpperCase().replace(/-/g, "")).length;
      return {
        code: h.code,
        name: h.name,
        genderAllowed: h.genderAllowed,
        freeBeds,
        demand,
        overflow: Math.max(0, demand - freeBeds),
      };
    });

    res.json({
      success: true,
      data: {
        totalApplications,
        availableBeds: totalAvailableBeds,
        eligibleForAllocation,
        waitlisted,
        byHostel,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "Simulation failed." });
  }
});

// POST /api/allocations/run
// Allocate rooms according to student preferences.
router.post("/run", adminMiddleware, async (req, res) => {

  if (allocationRunInProgress) {
    return res.status(409).json({
      success: false,
      message: "An allocation run is already in progress. Please try again later."
    });
  }

  allocationRunInProgress = true;

  const results = {
    allocated: [],
    waitlisted: [],
    notAllocated: []
  };

  try {
    const filter = {
      status: { $in: ["SUBMITTED", "UNDER_REVIEW", "WAITLISTED"] }
    };
    if (req.admin.scopeGender) filter.gender = req.admin.scopeGender;

    if (req.body.applicationId !== undefined) {
      if (
        typeof req.body.applicationId !== "string" ||
        !req.body.applicationId.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "A valid application ID is required."
        });
      }

      filter.applicationId = req.body.applicationId.trim();
    }
    if (req.body.gender && ["Male", "Female"].includes(req.body.gender)) {
      filter.gender = req.body.gender;
    }
    if (req.admin.scopeGender) filter.gender = req.admin.scopeGender;

    const applications = await Application.find(filter)
      .sort({ cgpa: -1, submittedAt: 1 });

    // Preference-first ordering: students sharing the same wing, block, category and AC
    // preference are processed together (highest CGPA first) so they fill the same room
    // instead of being scattered into half-empty rooms.
    const prefGroupKey = (a) => {
      const p = a.preferences?.[0] || {};
      return [
        a.gender || "",
        String(p.hostelCode || p.hostelName || "").toUpperCase().replace(/-/g, ""),
        p.roomType || "",
        p.acPreference || "Either",
      ].join("|");
    };
    applications.sort((a, b) => {
      const pa = Number(a.priorityScore || 0);
      const pb = Number(b.priorityScore || 0);
      if (pb !== pa) return pb - pa;
      const ga = prefGroupKey(a);
      const gb = prefGroupKey(b);
      if (ga !== gb) return ga.localeCompare(gb);
      return (b.cgpa || 0) - (a.cgpa || 0) ||
        new Date(a.submittedAt || 0).getTime() - new Date(b.submittedAt || 0).getTime();
    });

    const allActiveHostels = await Hostel.find().lean();
    const resolveHostelFromPref = (pref) => {
      if (!pref) return null;
      if (pref.hostelId) {
        const byId = allActiveHostels.find((h) => String(h._id) === String(pref.hostelId));
        if (byId) return byId;
      }
      if (pref.hostelCode) {
        const normCode = pref.hostelCode.toUpperCase().replace(/-/g, "");
        const byCode = allActiveHostels.find((h) => h.code.toUpperCase().replace(/-/g, "") === normCode);
        if (byCode) return byCode;
      }
      if (pref.hostelName) {
        const normName = pref.hostelName.trim().toLowerCase();
        const byName = allActiveHostels.find((h) => h.name.trim().toLowerCase() === normName);
        if (byName) return byName;
      }
      return null;
    };

    const processedRolls = new Set();

    for (const application of applications) {
      if (processedRolls.has(application.studentRollNumber)) continue;

      if (req.body.hostelCode) {
        const targetNorm = String(req.body.hostelCode).toUpperCase().replace(/-/g, "");
        const pCode = (application.preferences?.[0]?.hostelCode || "").toUpperCase().replace(/-/g, "");
        if (pCode && pCode !== targetNorm) continue;
      }
      if (req.body.roomType && application.preferences?.[0]?.roomType && application.preferences[0].roomType !== req.body.roomType) {
        continue;
      }

      // Prevent duplicate active allocation for same student
      const alreadyAllocated = await Application.findOne({
        studentRollNumber: application.studentRollNumber,
        status: "ALLOCATED",
      }).lean();
      if (alreadyAllocated) {
        results.notAllocated.push({
          applicationId: application.applicationId,
          studentRollNumber: application.studentRollNumber,
          studentName: application.studentName,
          reason: `Student already has an active room allotment (#${alreadyAllocated.applicationId}).`,
        });
        continue;
      }

      const preferences = [...(application.preferences || [])]
        .sort((a, b) => (a.priority || 1) - (b.priority || 1));

      // Check for mutually accepted matchmaker partner or linked group members
      const acceptedPair = await FriendRequest.findOne({
        status: "accepted",
        $or: [
          { fromRollNumber: application.studentRollNumber },
          { toRollNumber: application.studentRollNumber },
        ],
      }).lean();

      const partnerRolls = [];
      if (acceptedPair) {
        const pRoll =
          acceptedPair.fromRollNumber === application.studentRollNumber
            ? acceptedPair.toRollNumber
            : acceptedPair.fromRollNumber;
        if (pRoll && !processedRolls.has(pRoll)) partnerRolls.push(pRoll);
      }
      if (application.bookingMode === "group" && Array.isArray(application.friendRollNumbers)) {
        for (const fr of application.friendRollNumbers) {
          if (fr && fr !== application.studentRollNumber && !partnerRolls.includes(fr) && !processedRolls.has(fr)) {
            partnerRolls.push(fr);
          }
        }
      }

      const partnerApps = partnerRolls.length > 0
        ? await Application.find({
            studentRollNumber: { $in: partnerRolls },
            gender: application.gender,
            status: { $in: ["SUBMITTED", "UNDER_REVIEW", "WAITLISTED"] },
          })
        : [];

      const cohortApps = [application, ...partnerApps];

      // Try joint same-room allocation first if cohort > 1
      if (cohortApps.length > 1) {
        const primaryPref = preferences[0] || {};
        const primaryHostel = resolveHostelFromPref(primaryPref);
        const wingHostels = allActiveHostels.filter(
          (h) => !h.genderAllowed || /^co-ed$/i.test(h.genderAllowed) || h.genderAllowed === application.gender
        );
        const orderedHostels = primaryHostel
          ? [primaryHostel, ...wingHostels.filter((h) => String(h._id) !== String(primaryHostel._id))]
          : wingHostels;

        let cohortRoom = null;
        let cohortHostel = null;
        for (const candHostel of orderedHostels) {
          if (candHostel.genderAllowed && !/^co-ed$/i.test(candHostel.genderAllowed) && candHostel.genderAllowed !== application.gender) continue;
          const rq = {
            hostelId: candHostel._id,
            availableBeds: { $gte: cohortApps.length },
            isUnderMaintenance: { $ne: true },
            isBlocked: { $ne: true },
            $or: [{ occupancyGender: null }, { occupancyGender: application.gender }],
          };
          if (primaryPref.roomType) rq.roomType = primaryPref.roomType;
          if (primaryPref.acPreference && primaryPref.acPreference !== "Either") rq.acType = primaryPref.acPreference;
          const found = await Room.findOne(rq).sort({ availableBeds: 1, floor: 1, roomNumber: 1 }).lean();
          if (found) {
            cohortRoom = found;
            cohortHostel = candHostel;
            break;
          }
        }
        if (!cohortRoom) {
          for (const candHostel of orderedHostels) {
            if (candHostel.genderAllowed && !/^co-ed$/i.test(candHostel.genderAllowed) && candHostel.genderAllowed !== application.gender) continue;
            const found = await Room.findOne({
              hostelId: candHostel._id,
              availableBeds: { $gte: cohortApps.length },
              isUnderMaintenance: { $ne: true },
              isBlocked: { $ne: true },
              $or: [{ occupancyGender: null }, { occupancyGender: application.gender }],
            }).sort({ availableBeds: 1, floor: 1, roomNumber: 1 }).lean();
            if (found) {
              cohortRoom = found;
              cohortHostel = candHostel;
              break;
            }
          }
        }

        if (cohortRoom && cohortHostel) {
          const lockedCohortRoom = await Room.findOneAndUpdate(
            {
              _id: cohortRoom._id,
              availableBeds: { $gte: cohortApps.length },
              $or: [{ occupancyGender: null }, { occupancyGender: application.gender }],
            },
            { $inc: { availableBeds: -cohortApps.length }, $set: { occupancyGender: application.gender } },
            { new: true }
          );
          if (lockedCohortRoom) {
            const freeBeds = await Bed.find({ roomId: cohortRoom._id, isOccupied: false })
              .sort({ bedNumber: 1 })
              .limit(cohortApps.length);
            if (freeBeds.length === cohortApps.length) {
              const now = new Date();
              for (let i = 0; i < cohortApps.length; i++) {
                const memberApp = cohortApps[i];
                const memberBed = freeBeds[i];
                await Bed.updateOne(
                  { _id: memberBed._id },
                  {
                    $set: {
                      isOccupied: true,
                      occupiedBy: {
                        studentId: memberApp.studentId,
                        rollNumber: memberApp.studentRollNumber,
                        name: memberApp.studentName,
                        department: memberApp.department,
                        gender: memberApp.gender,
                      },
                    },
                  }
                );
                await Application.updateOne(
                  { _id: memberApp._id },
                  {
                    $set: {
                      status: "ALLOCATED",
                      assignedHostelId: cohortHostel._id,
                      assignedHostelName: cohortHostel.name,
                      assignedRoomId: cohortRoom._id,
                      assignedRoomNumber: cohortRoom.roomNumber,
                      assignedBedNumber: String(memberBed.bedNumber),
                      assignedFloor: cohortRoom.floor,
                      assignedRoomType: cohortRoom.roomType,
                      assignedAcType: cohortRoom.acType,
                      allotmentSource: acceptedPair ? "Matchmaker Mutual Allotment" : "Group Allotment",
                      allocatedAt: now,
                    },
                  }
                );
                processedRolls.add(memberApp.studentRollNumber);
                const info = {
                  applicationId: memberApp.applicationId,
                  studentRollNumber: memberApp.studentRollNumber,
                  studentName: memberApp.studentName,
                  cgpa: memberApp.cgpa,
                  gender: memberApp.gender,
                  hostelCode: cohortHostel.code,
                  hostelName: cohortHostel.name,
                  floor: cohortRoom.floor,
                  roomNumber: cohortRoom.roomNumber,
                  roomType: cohortRoom.roomType,
                  acType: cohortRoom.acType,
                  bedNumber: String(memberBed.bedNumber),
                  allotmentMethod: acceptedPair ? "Matchmaker Mutual Allotment" : "Group Allotment",
                };
                results.allocated.push(info);
                await Notification.create({
                  recipientRole: "student",
                  recipientRoll: memberApp.studentRollNumber,
                  type: "APPLICATION_ALLOCATED",
                  title: "Joint Room Allotted!",
                  message: `Allotted together in ${cohortHostel.name} (${cohortHostel.code}) · Floor ${cohortRoom.floor} · Room ${cohortRoom.roomNumber} · Bed #${memberBed.bedNumber}.`,
                  metadata: info,
                }).catch(() => {});
              }
              await Hostel.updateOne({ _id: cohortHostel._id }, { $inc: { availableCapacity: -cohortApps.length } });
              if (acceptedPair) {
                await FriendRequest.updateOne(
                  { _id: acceptedPair._id },
                  { $set: { status: "allocated", allocatedHostelName: cohortHostel.name, allocatedRoomNumber: cohortRoom.roomNumber } }
                );
              }
              continue;
            } else {
              await Room.updateOne({ _id: cohortRoom._id }, { $inc: { availableBeds: cohortApps.length } });
            }
          }
        }
      }

      // Build candidate preferences + fallback same-wing category search + any-room fallback
      const prefSteps = [...preferences];
      const primaryP = preferences[0] || {};
      const eligibleWingHostels = allActiveHostels.filter(
        (h) => !h.genderAllowed || /^co-ed$/i.test(h.genderAllowed) || h.genderAllowed === application.gender
      );
      const primaryHostelObj = resolveHostelFromPref(primaryP);
      const orderedFallbackHostels = primaryHostelObj
        ? [primaryHostelObj, ...eligibleWingHostels.filter((h) => String(h._id) !== String(primaryHostelObj._id))]
        : eligibleWingHostels;

      // Tier 2: Same roomType & AC in alternate same-gender hostels
      for (const fallbackHostel of eligibleWingHostels) {
        prefSteps.push({
          hostelId: fallbackHostel._id,
          hostelCode: fallbackHostel.code,
          hostelName: fallbackHostel.name,
          roomType: primaryP.roomType || "",
          acPreference: primaryP.acPreference || "Either",
          priority: 97,
          isFallback: true,
        });
      }
      // Tier 3: Same roomType (any AC) across preferred + alternate hostels
      for (const fallbackHostel of orderedFallbackHostels) {
        prefSteps.push({
          hostelId: fallbackHostel._id,
          hostelCode: fallbackHostel.code,
          hostelName: fallbackHostel.name,
          roomType: primaryP.roomType || "",
          acPreference: "Either",
          priority: 98,
          isFallback: true,
        });
      }
      // Tier 4: Any available room across preferred + alternate hostels
      for (const fallbackHostel of orderedFallbackHostels) {
        prefSteps.push({
          hostelId: fallbackHostel._id,
          hostelCode: fallbackHostel.code,
          hostelName: fallbackHostel.name,
          roomType: "",
          acPreference: "Either",
          priority: 99,
          isFallback: true,
        });
      }

      let assigned = null;
      let applicationChanged = false;

      for (const preference of prefSteps) {
        const hostel = resolveHostelFromPref(preference);
        if (!hostel) continue;

        if (
          hostel.genderAllowed &&
          !/^co-ed$/i.test(hostel.genderAllowed) &&
          hostel.genderAllowed !== application.gender
        ) {
          continue;
        }

        const roomQuery = {
          hostelId: hostel._id,
          availableBeds: { $gt: 0 },
          isUnderMaintenance: { $ne: true },
          isBlocked: { $ne: true },
        };

        if (preference.roomType) {
          roomQuery.roomType = preference.roomType;
        }

        if (
          preference.acPreference &&
          preference.acPreference !== "Either"
        ) {
          roomQuery.acType = preference.acPreference;
        }

        if (
          application.specialAccommodations &&
          /ground|mobility|wheelchair|accessible/i.test(
            application.specialAccommodations
          )
        ) {
          roomQuery.isPwDAccessible = true;
        }

        // Co-locate same-preference/same-block students by filling partially-occupied matching rooms first!
        const roomQueries = [roomQuery];
        if (roomQuery.isPwDAccessible) {
          // Prefer accessible rooms, but fall back to any compatible room when none exist
          // so an accessibility request never blocks the student permanently.
          const fallback = { ...roomQuery };
          delete fallback.isPwDAccessible;
          roomQueries.push(fallback);
        }

        const rooms = [];
        for (const rq of roomQueries) {
          const found = await Room.find(rq)
            .sort({ availableBeds: 1, floor: 1, roomNumber: 1 });
          for (const f of found) {
            if (!rooms.some((existing) => String(existing._id) === String(f._id))) {
              rooms.push(f);
            }
          }
        }

        for (const room of rooms) {

          // Atomically lock the room to the student's gender.
          const lockedRoom = await Room.findOneAndUpdate(
            {
              _id: room._id,
              availableBeds: { $gt: 0 },
              $or: [
                { occupancyGender: null },
                { occupancyGender: application.gender }
              ]
            },
            {
              $set: {
                occupancyGender: application.gender
              }
            },
            {
              new: true
            }
          );

          if (!lockedRoom) continue;

          let bed = null;
          let roomCountUpdated = false;
          let hostelCountUpdated = false;

          try {
            // Atomically reserve an unoccupied bed.
            bed = await Bed.findOneAndUpdate(
              {
                roomId: room._id,
                isOccupied: false
              },
              {
                $set: {
                  isOccupied: true,
                  occupiedBy: {
                    rollNumber: application.studentRollNumber,
                    name: application.studentName,
                    department: application.department,
                    gender: application.gender
                  }
                }
              },
              {
                new: true,
                sort: { bedNumber: 1 },
                runValidators: true
              }
            );

            if (!bed) {
              await clearRoomGenderIfEmpty(
                room._id,
                application.gender
              );
              continue;
            }

            // Atomically decrease room availability.
            const roomUpdate = await Room.updateOne(
              {
                _id: room._id,
                availableBeds: { $gt: 0 },
                occupancyGender: application.gender
              },
              {
                $inc: { availableBeds: -1 }
              }
            );

            if (roomUpdate.modifiedCount !== 1) {
              const error = new Error("Room capacity update failed.");
              error.code = "ALLOCATION_CONFLICT";
              throw error;
            }

            roomCountUpdated = true;

            // Atomically decrease hostel availability.
            const hostelUpdate = await Hostel.updateOne(
              {
                _id: hostel._id,
                availableCapacity: { $gt: 0 }
              },
              {
                $inc: { availableCapacity: -1 }
              }
            );

            if (hostelUpdate.modifiedCount !== 1) {
              const error = new Error("Hostel capacity update failed.");
              error.code = "ALLOCATION_CONFLICT";
              throw error;
            }

            hostelCountUpdated = true;

            // Update only if the application is still pending.
            const updatedApplication =
              await Application.findOneAndUpdate(
                {
                  _id: application._id,
                  status: {
                    $in: ["SUBMITTED", "UNDER_REVIEW", "WAITLISTED"]
                  }
                },
                {
                  $set: {
                    status: "ALLOCATED",
                    assignedHostelId: hostel._id,
                    assignedHostelName: hostel.name,
                    assignedRoomId: room._id,
                    assignedRoomNumber: room.roomNumber,
                    assignedBedNumber: String(bed.bedNumber),
                    assignedFloor: room.floor,
                    assignedRoomType: room.roomType,
                    assignedAcType: room.acType,
                    allotmentSource: preference.isFallback
                      ? "Smart Auto-Allocation (Alternate Hostel Fallback)"
                      : "Smart Auto-Allocation",
                    allocatedAt: new Date()
                  },
                  $push: {
                    auditLogs: {
                      action: "ALLOCATED",
                      actor: req.admin?.email || "Smart Engine",
                      note: `Allotted ${hostel.code} Room ${room.roomNumber} Bed ${bed.bedNumber}${preference.isFallback ? " (fallback hostel)" : ""}`,
                      timestamp: new Date(),
                    }
                  }
                },
                {
                  new: true,
                  runValidators: true
                }
              );

            if (!updatedApplication) {
              applicationChanged = true;

              const error = new Error(
                "Application status changed during allocation."
              );

              error.code = "ALLOCATION_CONFLICT";
              throw error;
            }

            assigned = {
              applicationId: application.applicationId,
              studentRollNumber: application.studentRollNumber,
              studentName: application.studentName,
              cgpa: application.cgpa,
              gender: application.gender,
              hostelCode: hostel.code,
              hostelName: hostel.name,
              floor: room.floor,
              roomNumber: room.roomNumber,
              roomType: room.roomType,
              acType: room.acType,
              bedNumber: String(bed.bedNumber),
              preferencePriority: preference.priority,
              allotmentMethod: "Smart Auto-Allocation",
            };
            processedRolls.add(application.studentRollNumber);

            break;

          } catch (error) {

            // Perform rollback only once.
            await rollbackAllocation({
              bed,
              room,
              hostel,
              application,
              roomCountUpdated,
              hostelCountUpdated
            });

            if (error.code === "ALLOCATION_CONFLICT") {
              if (applicationChanged) break;
              continue;
            }

            throw error;
          }
        }

        if (assigned || applicationChanged) break;
      }

      if (assigned) {
        results.allocated.push(assigned);
        await Notification.create({
          recipientRole: "student",
          recipientRoll: application.studentRollNumber,
          type: "APPLICATION_ALLOCATED",
          title: "Room Allotted!",
          message: `Your hostel room has been allotted: ${assigned.hostelName} · Room ${assigned.roomNumber} · Bed #${assigned.bedNumber}.`,
          metadata: assigned,
        }).catch(() => {});
      } else if (applicationChanged) {
        results.notAllocated.push({
          applicationId: application.applicationId,
          studentRollNumber: application.studentRollNumber,
          studentName: application.studentName,
          reason: "Application status changed during allocation."
        });
      } else {
        await Application.updateOne(
          { _id: application._id, status: { $in: ["SUBMITTED", "UNDER_REVIEW"] } },
          {
            $set: { status: "WAITLISTED" },
            $push: {
              auditLogs: {
                action: "WAITLISTED",
                actor: req.admin?.email || "Smart Engine",
                note: "All matching and fallback beds currently occupied; placed on waitlist.",
                timestamp: new Date(),
              }
            }
          }
        ).catch(() => {});
        const wlItem = {
          applicationId: application.applicationId,
          studentRollNumber: application.studentRollNumber,
          studentName: application.studentName,
          reason: "All eligible beds occupied — moved to Waitlist."
        };
        results.waitlisted.push(wlItem);
        results.notAllocated.push(wlItem);
      }
    }

    return res.json({
      success: true,
      message: `Allocation run complete: ${results.allocated.length} allocated, ${results.notAllocated.length} not allocated.`,
      data: results
    });

  } catch (err) {
    console.error("[API:Allocations] Allocation run failed:", err);

    return res.status(500).json({
      success: false,
      message:
        "Allocation failed. Check the server logs and current bed occupancy before retrying."
    });

  } finally {
    allocationRunInProgress = false;
  }
});


// GET /api/allocations/roommates/:rollNumber
// Retrieve roommates and compatibility scores.
router.get(
  "/roommates/:rollNumber",
  authMiddleware,
  async (req, res) => {
    try {
      const rollNumber = req.params.rollNumber.trim().toUpperCase();

      const application = await Application.findOne({
        studentRollNumber: rollNumber,
        status: "ALLOCATED",
        assignedRoomId: { $ne: null }
      });

      if (!application) {
        return res.status(404).json({
          success: false,
          message: "Student has no confirmed room allocation yet."
        });
      }

      const currentStudent = await Student.findOne({
        rollNumber
      }).lean();

      if (!currentStudent) {
        return res.status(404).json({
          success: false,
          message: "Student profile not found."
        });
      }

      const beds = await Bed.find({
        roomId: application.assignedRoomId,
        isOccupied: true
      }).lean();

      const roommateRollNumbers = beds
        .filter(
          bed => bed.occupiedBy?.rollNumber !== rollNumber
        )
        .map(bed => bed.occupiedBy?.rollNumber)
        .filter(Boolean);

      const roommates = [];

      for (const roommateRollNumber of roommateRollNumbers) {
        const roommate = await Student.findOne({
          rollNumber: roommateRollNumber
        }).lean();

        if (!roommate) continue;

        const compatibility = calculateCompatibility(
          currentStudent,
          roommate
        );

        roommates.push({
          rollNumber: roommate.rollNumber,
          name: roommate.name,
          department: roommate.department,
          compatibility
        });
      }

      return res.json({
        success: true,
        data: {
          hostel: application.assignedHostelName,
          roomNumber: application.assignedRoomNumber,
          roommates
        }
      });

    } catch (err) {
      console.error("Roommate matching error:", err);

      return res.status(500).json({
        success: false,
        message: "Could not retrieve roommate compatibility."
      });
    }
  }
);

// POST /api/allocations/allocate-pair
// Atomically allocate two mutually-matched students into the same eligible room.
router.post("/allocate-pair", adminMiddleware, async (req, res) => {
  try {
    const { friendRequestId, rollA, rollB, allowFallback = false } = req.body;
    const normA = String(rollA || "").trim().toUpperCase();
    const normB = String(rollB || "").trim().toUpperCase();
    if (!normA || !normB || normA === normB) {
      return res.status(400).json({ success: false, message: "Two distinct student roll numbers are required." });
    }

    const apps = await Application.find({
      studentRollNumber: { $in: [normA, normB] },
      status: { $in: ["SUBMITTED", "UNDER_REVIEW", "ALLOCATED"] },
    }).lean();

    const appA = apps.find((a) => a.studentRollNumber === normA);
    const appB = apps.find((a) => a.studentRollNumber === normB);

    if (!appA || !appB) {
      return res.status(400).json({
        success: false,
        message: `Both matched students must submit a hostel application first. Missing: ${!appA ? normA : ""} ${!appB ? normB : ""}`.trim(),
      });
    }
    if (appA.status === "ALLOCATED" || appB.status === "ALLOCATED") {
      return res.status(409).json({
        success: false,
        message: "One or both students already have an active room allocation.",
      });
    }
    if (appA.gender !== appB.gender) {
      return res.status(400).json({
        success: false,
        message: "Gender mismatch: cannot allot students of different gender wings to the same room.",
      });
    }

    const prefA = appA.preferences?.[0] || {};
    const targetGender = appA.gender;
    const hostelFilter = {
      genderAllowed: { $in: [targetGender, "Co-Ed"] },
    };
    if (!allowFallback && prefA.hostelId) {
      hostelFilter._id = prefA.hostelId;
    }

    const eligibleHostels = await Hostel.find(hostelFilter).lean();
    const hostelIds = eligibleHostels.map((h) => h._id);

    const roomQuery = {
      hostelId: { $in: hostelIds },
      availableBeds: { $gte: 2 },
      $or: [{ occupancyGender: null }, { occupancyGender: targetGender }],
    };
    if (!allowFallback && prefA.roomType) {
      roomQuery.roomType = prefA.roomType;
    }
    if (!allowFallback && prefA.acPreference) {
      roomQuery.acType = prefA.acPreference;
    }

    const candidateRoom = await Room.findOneAndUpdate(
      roomQuery,
      { $inc: { availableBeds: -2 }, $set: { occupancyGender: targetGender } },
      { new: true }
    );

    if (!candidateRoom) {
      return res.status(409).json({
        success: false,
        message: allowFallback
          ? `No eligible ${targetGender} room with 2 vacant beds is currently available.`
          : "No room with 2 vacant beds matched the exact preference. Retry with alternative room fallback enabled.",
      });
    }

    const hostelDoc = eligibleHostels.find((h) => String(h._id) === String(candidateRoom.hostelId));
    const vacantBeds = await Bed.find({ roomId: candidateRoom._id, isOccupied: false }).limit(2);

    if (vacantBeds.length < 2) {
      await Room.updateOne({ _id: candidateRoom._id }, { $inc: { availableBeds: 2 } });
      return res.status(409).json({ success: false, message: "Insufficient vacant bed records in selected room." });
    }

    const [bed1, bed2] = vacantBeds;
    await Bed.updateOne(
      { _id: bed1._id },
      { $set: { isOccupied: true, occupiedBy: { studentId: appA.studentId, rollNumber: normA, name: appA.studentName } } }
    );
    await Bed.updateOne(
      { _id: bed2._id },
      { $set: { isOccupied: true, occupiedBy: { studentId: appB.studentId, rollNumber: normB, name: appB.studentName } } }
    );

    if (hostelDoc) {
      await Hostel.updateOne({ _id: hostelDoc._id }, { $inc: { availableCapacity: -2 } });
    }

    const now = new Date();
    const hName = hostelDoc?.name || candidateRoom.hostelName || "Allotted Hostel";
    await Application.updateOne(
      { _id: appA._id },
      {
        $set: {
          status: "ALLOCATED",
          assignedHostelId: candidateRoom.hostelId,
          assignedHostelName: hName,
          assignedRoomId: candidateRoom._id,
          assignedRoomNumber: candidateRoom.roomNumber,
          assignedBedNumber: String(bed1.bedNumber),
          assignedFloor: candidateRoom.floor,
          assignedRoomType: candidateRoom.roomType,
          assignedAcType: candidateRoom.acType,
          allotmentSource: "Matchmaker Mutual Allotment",
          allocatedAt: now,
        },
      }
    );
    await Application.updateOne(
      { _id: appB._id },
      {
        $set: {
          status: "ALLOCATED",
          assignedHostelId: candidateRoom.hostelId,
          assignedHostelName: hName,
          assignedRoomId: candidateRoom._id,
          assignedRoomNumber: candidateRoom.roomNumber,
          assignedBedNumber: String(bed2.bedNumber),
          assignedFloor: candidateRoom.floor,
          assignedRoomType: candidateRoom.roomType,
          assignedAcType: candidateRoom.acType,
          allotmentSource: "Matchmaker Mutual Allotment",
          allocatedAt: now,
        },
      }
    );

    if (friendRequestId) {
      await FriendRequest.updateOne(
        { _id: friendRequestId },
        {
          $set: {
            status: "allocated",
            allocatedHostelName: hName,
            allocatedRoomNumber: candidateRoom.roomNumber,
          },
        }
      );
    }

    await Notification.insertMany([
      {
        recipientRole: "student",
        recipientRoll: normA,
        type: "APPLICATION_ALLOCATED",
        title: "Joint Roommate Allotment Confirmed!",
        message: `You and ${appB.studentName} (${normB}) were allotted ${hName} · Room ${candidateRoom.roomNumber} · Bed #${bed1.bedNumber}.`,
      },
      {
        recipientRole: "student",
        recipientRoll: normB,
        type: "APPLICATION_ALLOCATED",
        title: "Joint Roommate Allotment Confirmed!",
        message: `You and ${appA.studentName} (${normA}) were allotted ${hName} · Room ${candidateRoom.roomNumber} · Bed #${bed2.bedNumber}.`,
      },
    ]).catch(() => {});

    return res.json({
      success: true,
      message: `Jointly allotted ${normA} (Bed #${bed1.bedNumber}) & ${normB} (Bed #${bed2.bedNumber}) in ${hName} Room ${candidateRoom.roomNumber}.`,
      data: {
        hostelName: hName,
        roomNumber: candidateRoom.roomNumber,
        allocations: [
          { rollNumber: normA, bedNumber: bed1.bedNumber },
          { rollNumber: normB, bedNumber: bed2.bedNumber },
        ],
      },
    });
  } catch (err) {
    console.error("[API:Allocations:Pair] Error:", err);
    return res.status(500).json({ success: false, message: "Joint pair allocation failed." });
  }
});

// POST /api/allocations/manual
// Admin manual allocation of a specific application to a specific room/bed with strict integrity checks.
router.post("/manual", adminMiddleware, async (req, res) => {
  try {
    const { applicationId, roomId, bedId, overrideReason } = req.body;
    if (!applicationId || !roomId) {
      return res.status(400).json({ success: false, message: "applicationId and roomId are required." });
    }

    const appDoc = await Application.findOne({ applicationId });
    if (!appDoc) {
      return res.status(404).json({ success: false, message: "Application not found." });
    }
    if (req.admin.scopeGender && appDoc.gender !== req.admin.scopeGender) return res.status(403).json({ success: false, message: "This warden can only allocate applications in their hostel wing." });
    if (appDoc.status === "ALLOCATED") {
      return res.status(409).json({ success: false, message: "Student already has an active room allotment." });
    }
    if (["REJECTED", "CANCELLED"].includes(appDoc.status)) {
      return res.status(400).json({ success: false, message: `Cannot allot an application with status ${appDoc.status}.` });
    }

    // One Student = At Most One Active Bed check across all applications
    const existingActive = await Application.findOne({
      studentRollNumber: appDoc.studentRollNumber,
      status: "ALLOCATED",
      _id: { $ne: appDoc._id },
    }).lean();
    if (existingActive) {
      return res.status(409).json({
        success: false,
        message: `Student ${appDoc.studentRollNumber} already has active allotment #${existingActive.applicationId}.`,
      });
    }

    const room = await Room.findById(roomId).lean();
    if (!room) {
      return res.status(404).json({ success: false, message: "Room not found." });
    }
    const hostel = await Hostel.findById(room.hostelId).lean();
    if (!hostel) {
      return res.status(404).json({ success: false, message: "Hostel not found." });
    }
    if (req.admin.scopeGender && hostel.genderAllowed !== req.admin.scopeGender) return res.status(403).json({ success: false, message: "This warden can only allocate rooms in their hostel wing." });

    // Enforce gender wing strictly
    if (hostel.genderAllowed && hostel.genderAllowed !== "Co-Ed" && hostel.genderAllowed !== appDoc.gender) {
      return res.status(400).json({
        success: false,
        message: `Gender wing mismatch: ${appDoc.gender} student cannot be allotted to ${hostel.code} (${hostel.genderAllowed} Wing).`,
      });
    }
    if (room.occupancyGender && room.occupancyGender !== appDoc.gender) {
      return res.status(400).json({
        success: false,
        message: `Room ${room.roomNumber} is currently occupied by ${room.occupancyGender} wing.`,
      });
    }

    // Enforce same seater & AC category unless overrideReason provided; allow alternate same-wing hostel with same category automatically
    const pref = appDoc.preferences?.[0] || {};
    const categoryMismatch = pref.roomType && room.roomType !== pref.roomType;
    const acMismatch = pref.acPreference && pref.acPreference !== "Either" && room.acType !== pref.acPreference;
    const hostelMismatch = pref.hostelCode && hostel.code !== pref.hostelCode;
    if ((categoryMismatch || acMismatch) && !String(overrideReason || "").trim()) {
      return res.status(400).json({
        success: false,
        message: `Room (${hostel.code} ${room.acType} ${room.roomType}) differs from student preference (${pref.hostelCode || "Any"} ${pref.acPreference || ""} ${pref.roomType || ""}). Provide an overrideReason to proceed.`,
      });
    }

    // Atomically lock Room & Bed
    const lockedRoom = await Room.findOneAndUpdate(
      { _id: room._id, availableBeds: { $gte: 1 }, $or: [{ occupancyGender: null }, { occupancyGender: appDoc.gender }] },
      { $inc: { availableBeds: -1 }, $set: { occupancyGender: appDoc.gender } },
      { new: true }
    );
    if (!lockedRoom) {
      return res.status(409).json({ success: false, message: "No vacant beds remaining in this room." });
    }

    const bedQuery = bedId ? { _id: bedId, roomId: room._id, isOccupied: false } : { roomId: room._id, isOccupied: false };
    const lockedBed = await Bed.findOneAndUpdate(
      bedQuery,
      {
        $set: {
          isOccupied: true,
          occupiedBy: {
            studentId: appDoc.studentId,
            rollNumber: appDoc.studentRollNumber,
            name: appDoc.studentName,
            department: appDoc.department || "LPU Student",
            gender: appDoc.gender,
          },
        },
      },
      { new: true }
    );

    if (!lockedBed) {
      await Room.updateOne({ _id: room._id }, { $inc: { availableBeds: 1 } });
      return res.status(409).json({ success: false, message: "Selected bed is already occupied." });
    }

    await Hostel.updateOne({ _id: hostel._id }, { $inc: { availableCapacity: -1 } });

    appDoc.status = "ALLOCATED";
    appDoc.assignedHostelId = hostel._id;
    appDoc.assignedHostelName = hostel.name;
    appDoc.assignedRoomId = room._id;
    appDoc.assignedRoomNumber = room.roomNumber;
    appDoc.assignedBedNumber = String(lockedBed.bedNumber);
    appDoc.assignedFloor = room.floor;
    appDoc.assignedRoomType = room.roomType;
    appDoc.assignedAcType = room.acType;
    appDoc.allotmentSource = hostelMismatch && !categoryMismatch && !acMismatch
      ? "Manual Alternate Hostel (Same Category)"
      : "Manual Admin Allotment";
    appDoc.allocatedAt = new Date();
    await appDoc.save();

    await Notification.create({
      recipientRole: "student",
      recipientRoll: appDoc.studentRollNumber,
      type: "APPLICATION_ALLOCATED",
      title: "Room Allotted (Manual Assignment)",
      message: `Warden allotted you ${hostel.name} (${hostel.code}) · Floor ${room.floor} · Room ${room.roomNumber} · Bed #${lockedBed.bedNumber}.`,
      metadata: {
        applicationId: appDoc.applicationId,
        hostelCode: hostel.code,
        roomNumber: room.roomNumber,
        bedNumber: lockedBed.bedNumber,
        method: "Manual Allotment",
      },
    }).catch(() => {});

    return res.json({
      success: true,
      message: `Allotted ${appDoc.studentName} (${appDoc.studentRollNumber}) to ${hostel.code} Room ${room.roomNumber} Bed #${lockedBed.bedNumber}.`,
      data: appDoc,
    });
  } catch (err) {
    console.error("[API:Allocations:Manual] Error:", err);
    return res.status(500).json({ success: false, message: "Manual allocation failed." });
  }
});

// POST /api/allocations/release
// Safely release / un-allot a bed and return the student's application to UNDER_REVIEW.
router.post("/release", adminMiddleware, async (req, res) => {
  try {
    const { bedId, reason } = req.body;
    if (!bedId) {
      return res.status(400).json({ success: false, message: "bedId is required." });
    }

    const existingBed = await Bed.findById(bedId).lean();
    const existingRoom = existingBed ? await Room.findById(existingBed.roomId).lean() : null;
    const existingHostel = existingRoom ? await Hostel.findById(existingRoom.hostelId).lean() : null;
    if (req.admin.scopeGender && existingHostel?.genderAllowed !== req.admin.scopeGender) return res.status(403).json({ success: false, message: "This warden can only release beds in their hostel wing." });
    const bed = await Bed.findOneAndUpdate(
      { _id: bedId, isOccupied: true },
      { $set: { isOccupied: false }, $unset: { occupiedBy: 1 } },
      { new: false }
    );
    if (!bed) {
      return res.status(404).json({ success: false, message: "Occupied bed not found." });
    }

    const roll = bed.occupiedBy?.rollNumber;
    const room = await Room.findByIdAndUpdate(bed.roomId, { $inc: { availableBeds: 1 } }, { new: true });
    if (room) {
      await clearRoomGenderIfEmpty(room._id, bed.occupiedBy?.gender || room.occupancyGender);
      await Hostel.updateOne({ _id: room.hostelId }, { $inc: { availableCapacity: 1 } });
    }

    if (roll) {
      await Application.updateMany(
        { studentRollNumber: roll, assignedRoomId: bed.roomId, status: "ALLOCATED" },
        {
          $set: {
            status: "UNDER_REVIEW",
            assignedHostelId: null,
            assignedHostelName: "",
            assignedRoomId: null,
            assignedRoomNumber: "",
            assignedBedNumber: "",
            assignedFloor: null,
            assignedRoomType: "",
            assignedAcType: "",
            allotmentSource: "",
            allocatedAt: null,
          },
        }
      );

      await Notification.create({
        recipientRole: "student",
        recipientRoll: roll,
        type: "INFO",
        title: "Room Allotment Released",
        message: `Your room allotment (Room ${room?.roomNumber || ""} Bed #${bed.bedNumber}) was released by the Warden${reason ? `: ${reason}` : "."}`,
      }).catch(() => {});
    }

    return res.json({
      success: true,
      message: `Released Bed #${bed.bedNumber}${roll ? ` (previously ${roll})` : ""}.`,
    });
  } catch (err) {
    console.error("[API:Allocations:Release] Error:", err);
    return res.status(500).json({ success: false, message: "Failed to release bed." });
  }
});

module.exports = router;
