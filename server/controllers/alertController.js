import Alert from '../models/Alert.js';
import Field from '../models/Field.js';

/**
 * GET /api/alerts — the logged-in account's alerts, newest first.
 * Alerts are joined to the account through the owning field, so one
 * farmer can never read another farmer's alerts.
 */
export async function getAlerts(req, res) {
  try {
    const myFields = await Field.find({ owner: req.user._id }).select('_id');
    const alerts = await Alert.find({ field: { $in: myFields.map((f) => f._id) } })
      .sort({ createdAt: -1 })
      .populate('field', 'cropType areaHectares location.name');
    res.json(alerts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// PUT /api/alerts/:id/read — mark one of the account's alerts as read
export async function markAlertRead(req, res) {
  try {
    const myFields = await Field.find({ owner: req.user._id }).select('_id');
    const alert = await Alert.findOneAndUpdate(
      { _id: req.params.id, field: { $in: myFields.map((f) => f._id) } },
      { isRead: true },
      { new: true }
    );
    if (!alert) return res.status(404).json({ error: 'Alert not found' });
    res.json(alert);
  } catch (err) {
    if (err.name === 'CastError') return res.status(404).json({ error: 'Alert not found' });
    res.status(500).json({ error: err.message });
  }
}
