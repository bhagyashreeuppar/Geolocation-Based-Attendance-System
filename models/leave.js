const mongoose = require('mongoose');

const LeaveSchema = new mongoose.Schema({
    employeeId: { type: String, required: true },
    name: { type: String, required: true },

    
    managerId: { type: String, default: null },
    managerComment: { type: String, default: null },
    reviewedAt: { type: Date, default: null },

    fromDate: { type: Date, required: true },
    toDate: { type: Date, required: true },
    reason: { type: String, required: true },

    
    status: {
        type: String,
        enum: ['Pending', 'Approved', 'Rejected', 'Accepted'],
        default: 'Pending'
    },
});

module.exports = mongoose.model('Leave', LeaveSchema);

