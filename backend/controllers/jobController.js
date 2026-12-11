import mongoose from 'mongoose';
import Job from '../models/Job.js';
import { validateJobPayload } from '../utils/validateJobPayload.js';

const ALLOWED_STATUSES = ['Applied', 'Interview', 'Selected', 'Rejected'];

export async function getJobs(req, res) {
  const { status, search } = req.query;
  const filter = {};

  if (status !== undefined && (
    typeof status !== 'string' ||
    (status !== 'All' && !ALLOWED_STATUSES.includes(status))
  )) {
    return res.status(400).json({ success: false, message: 'Status must be All or one of: Applied, Interview, Selected, Rejected.' });
  }

  if (search !== undefined && typeof search !== 'string') {
    return res.status(400).json({ success: false, message: 'Search must be a string.' });
  }

  if (status && status !== 'All') {
    filter.status = status;
  }

  if (search && search.trim()) {
    const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { company: { $regex: escapedSearch, $options: 'i' } },
      { role: { $regex: escapedSearch, $options: 'i' } },
      { location: { $regex: escapedSearch, $options: 'i' } },
    ];
  }

  const jobs = await Job.find(filter).sort({ appliedDate: -1, createdAt: -1 });
  res.status(200).json({ success: true, count: jobs.length, data: jobs });
}

export async function getJobById(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid job ID.' });
  }

  const job = await Job.findById(req.params.id);
  if (!job) {
    return res.status(404).json({ success: false, message: 'Job application not found.' });
  }

  res.status(200).json({ success: true, data: job });
}

export async function createJob(req, res) {
  const jobData = validateJobPayload(req.body);
  const job = await Job.create(jobData);
  res.status(201).json({ success: true, message: 'Job application created.', data: job });
}

export async function updateJob(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid job ID.' });
  }

  const updates = validateJobPayload(req.body, { partial: true });
  const job = await Job.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });

  if (!job) {
    return res.status(404).json({ success: false, message: 'Job application not found.' });
  }

  res.status(200).json({ success: true, message: 'Job application updated.', data: job });
}

export async function deleteJob(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid job ID.' });
  }

  const job = await Job.findByIdAndDelete(req.params.id);
  if (!job) {
    return res.status(404).json({ success: false, message: 'Job application not found.' });
  }

  res.status(200).json({ success: true, message: 'Job application deleted.' });
}
