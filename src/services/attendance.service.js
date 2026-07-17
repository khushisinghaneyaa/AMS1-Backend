import MongoAttendanceRepository from "../repository/mongo.attendance.js";
import MongoUserRepository from "../repository/mongo.user.js";
import { AppError } from "../utils/error.utils.js";
import { saveBase64Image, getHaversineDistance } from "../utils/file.utils.js";
import { GEOFENCING_LAT, GEOFENCING_LON, GEOFENCING_RADIUS } from "../config/env.config.js";

const getLocalDateString = (dateObj = new Date()) => {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, "0");
  const day = String(dateObj.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const verifyGeofence = (location) => {
  const gfLat = GEOFENCING_LAT;
  const gfLon = GEOFENCING_LON;
  const gfRadius = GEOFENCING_RADIUS ? parseFloat(GEOFENCING_RADIUS) : 300;

  if (!gfLat || !gfLon) return;

  const distance = getHaversineDistance(
    parseFloat(gfLat),
    parseFloat(gfLon),
    location.latitude,
    location.longitude
  );

  if (distance > gfRadius) {
    throw new AppError(400, `Geofence verification failed. You are ${Math.round(distance)}m away from the office.`);
  }
};

const saveSelfie = (selfie, subDir) => {
  try {
    return saveBase64Image(selfie, subDir);
  } catch (error) {
    throw new AppError(400, "Failed to process webcam image.");
  }
};

const applyDateFilters = (query, filters) => {
  if (filters.startDate || filters.endDate) {
    query.punchIn = {};
    if (filters.startDate) {
      query.punchIn.$gte = new Date(filters.startDate);
    }
    if (filters.endDate) {
      const end = new Date(filters.endDate);
      end.setHours(23, 59, 59, 999);
      query.punchIn.$lte = end;
    }
  }
  if (filters.status) {
    query.status = filters.status;
  }
};

const punchIn = async (userId, { selfie, location }) => {
  const todayStr = getLocalDateString();
  const existing = await MongoAttendanceRepository.findAttendanceByEmployeeAndDate(userId, todayStr);
  if (existing) {
    throw new AppError(400, "You have already punched in today.");
  }

  verifyGeofence(location);
  const selfieUrl = saveSelfie(selfie, "attendance");

  return await MongoAttendanceRepository.createAttendance({
    employee: userId,
    date: todayStr,
    punchIn: new Date(),
    selfieUrl,
    location,
    status: "pending",
  });
};

const punchOut = async (userId, { selfie, location }) => {
  const todayStr = getLocalDateString();
  const attendance = await MongoAttendanceRepository.findAttendanceByEmployeeAndDate(userId, todayStr);
  if (!attendance) {
    throw new AppError(404, "No punch-in record found for today.");
  }
  if (attendance.punchOut) {
    throw new AppError(400, "You have already punched out today.");
  }

  verifyGeofence(location);
  const checkoutSelfieUrl = saveSelfie(selfie, "attendance-checkout");
  const punchOutTime = new Date();
  const punchInTime = new Date(attendance.punchIn);
  const diffMs = punchOutTime - punchInTime;
  const workingHours = parseFloat((diffMs / (1000 * 60 * 60)).toFixed(2));

  return await MongoAttendanceRepository.updateAttendance(attendance._id, {
    punchOut: punchOutTime,
    checkoutSelfieUrl,
    checkoutLocation: location,
    workingHours,
  });
};

const verifyAttendance = async (attendanceId, { status, remarks }) => {
  const attendance = await MongoAttendanceRepository.findAttendanceById(attendanceId);
  if (!attendance) {
    throw new AppError(404, "Attendance record not found.");
  }

  return await MongoAttendanceRepository.updateAttendance(attendanceId, {
    status,
    remarks,
  });
};

const getPersonalLogs = async (userId, filters = {}) => {
  const query = { employee: userId };
  applyDateFilters(query, filters);
  return await MongoAttendanceRepository.findAttendance(query);
};

const getTeamLogs = async (managerId, filters = {}) => {
  const users = await MongoUserRepository.findAllUsers();
  const teamUserIds = users
    .filter((u) => u.manager && u.manager._id.toString() === managerId.toString())
    .map((u) => u._id);

  const query = { employee: { $in: teamUserIds } };
  applyDateFilters(query, filters);
  return await MongoAttendanceRepository.findAttendance(query);
};

const getAllLogs = async (filters = {}) => {
  const query = {};
  if (filters.employeeId) {
    query.employee = filters.employeeId;
  }
  applyDateFilters(query, filters);
  return await MongoAttendanceRepository.findAttendance(query);
};

export default {
  getLocalDateString,
  punchIn,
  punchOut,
  verifyAttendance,
  getPersonalLogs,
  getTeamLogs,
  getAllLogs,
};
