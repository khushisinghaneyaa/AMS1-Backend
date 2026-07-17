import { Attendance } from "../models/attendance.model.js";

const createAttendance = async (data) => {
  const attendance = new Attendance(data);
  return await attendance.save();
};

const findAttendanceById = async (id) => {
  return await Attendance.findById(id)
    .populate("employee", "name email role manager")
    .populate("otRequest");
};

const findAttendanceByEmployeeAndDate = async (employeeId, date) => {
  return await Attendance.findOne({ employee: employeeId, date })
    .populate("otRequest");
};

const updateAttendance = async (id, updates) => {
  return await Attendance.findByIdAndUpdate(id, updates, { new: true })
    .populate("employee", "name email role manager")
    .populate("otRequest");
};

const findAttendance = async (query, options = {}) => {
  let q = Attendance.find(query).populate("employee", "name email role manager");
  if (options.sort) {
    q = q.sort(options.sort);
  } else {
    q = q.sort({ punchIn: -1 });
  }
  return await q;
};

export default {
  createAttendance,
  findAttendanceById,
  findAttendanceByEmployeeAndDate,
  updateAttendance,
  findAttendance,
};
