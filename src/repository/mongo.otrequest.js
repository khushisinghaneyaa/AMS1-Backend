import { OTRequest } from "../models/otrequest.model.js";

const createOTRequest = async (data) => {
  const otRequest = new OTRequest(data);
  return await otRequest.save();
};

const findOTRequestById = async (id) => {
  return await OTRequest.findById(id)
    .populate("employee", "name email role manager")
    .populate("attendance");
};

const updateOTRequest = async (id, updates) => {
  return await OTRequest.findByIdAndUpdate(id, updates, { new: true })
    .populate("employee", "name email role manager")
    .populate("attendance");
};

const findOTRequests = async (query) => {
  return await OTRequest.find(query)
    .populate("employee", "name email role manager")
    .populate("attendance")
    .sort({ createdAt: -1 });
};

export default {
  createOTRequest,
  findOTRequestById,
  updateOTRequest,
  findOTRequests,
};
