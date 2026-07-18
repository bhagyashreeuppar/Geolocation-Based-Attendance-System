const mongoose = require('mongoose');

const EmployeeSchema = new mongoose.Schema({
    name: { type: String, required: true },
    employeeId: { type: String, unique: true, required: true },
    department: { type: String, required: true },
    email: { type: String, required: true },
    password: { type: String, required: true },

   
    role: { type: String, enum: ['Admin', 'Manager', 'Employee'], default: 'Employee' },

    
    managerId: { type: String, default: null },
});

module.exports = mongoose.model('Employee', EmployeeSchema);

