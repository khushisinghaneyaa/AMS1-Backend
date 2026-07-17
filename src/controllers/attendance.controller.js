import attendanceService from "../services/attendance.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const punchIn = asyncHandler(async (req, res) => {
  const userId = req.user.id || req.user._id;
  const record = await attendanceService.punchIn(userId, req.body);
  res.success(201, "Punched in successfully.", record);
});

const punchOut = asyncHandler(async (req, res) => {
  const userId = req.user.id || req.user._id;
  const record = await attendanceService.punchOut(userId, req.body);
  res.success(200, "Punched out successfully.", record);
});

const getMe = asyncHandler(async (req, res) => {
  const userId = req.user.id || req.user._id;
  const logs = await attendanceService.getPersonalLogs(userId, req.query);
  res.success(200, "Personal attendance logs fetched.", logs);
});

const getTeam = asyncHandler(async (req, res) => {
  const managerId = req.user.id || req.user._id;
  const logs = await attendanceService.getTeamLogs(managerId, req.query);
  res.success(200, "Team attendance logs fetched.", logs);
});

const getAll = asyncHandler(async (req, res) => {
  const logs = await attendanceService.getAllLogs(req.query);
  res.success(200, "All attendance logs fetched.", logs);
});

const verify = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const record = await attendanceService.verifyAttendance(id, req.body);
  res.success(200, "Attendance log verified successfully.", record);
});

export default {
  punchIn,
  punchOut,
  getMe,
  getTeam,
  getAll,
  verify,
};
