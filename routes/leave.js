const express = require('express');
const router = express.Router();
const Leave = require('../models/leave');
const Employee = require('../models/Employee');
const auth = require('../middleware/auth');


router.post('/apply', auth, async (req, res) => {
    console.log('[leave/apply] req.body:', req.body);
    const { employeeId, name, fromDate, toDate, reason } = req.body;

    console.log('[leave/apply] req.user:', req.user);

    try {
    
        if (req.user.role === 'Employee' && req.user.employeeId !== employeeId) {
            return res.status(403).json({ msg: 'Forbidden' });
        }

        
        let managerId = null;
        if (employeeId) {
            const employee = await Employee.findOne({ employeeId }).select('managerId');
            managerId = employee ? employee.managerId : null;
        }

        const newLeave = new Leave({
            employeeId,
            name,
            managerId,
            fromDate,
            toDate,
            reason,
            status: 'Pending',
        });

        console.log('[leave/apply] saving leave...');
        await newLeave.save();
        console.log('[leave/apply] saved leave:', { id: newLeave._id, employeeId: newLeave.employeeId, status: newLeave.status });
        res.status(201).json({ msg: 'Leave Applied Successfully', leave: newLeave });
    } catch (error) {
        console.error('[leave/apply] save error:', error);
        res.status(500).json({ error: error.message });
    }
});


router.post('/review/:leaveId/approve', auth, async (req, res) => {
    const { leaveId } = req.params;
    const { managerComment } = req.body;

    try {
        if (!['Manager', 'Admin'].includes(req.user.role)) {
            return res.status(403).json({ msg: 'Forbidden' });
        }

        const leave = await Leave.findById(leaveId);
        if (!leave) return res.status(404).json({ msg: 'Leave not found' });

        

        leave.status = 'Approved';
        leave.managerComment = managerComment || null;
        leave.reviewedAt = new Date();
        await leave.save();

        res.status(200).json({ msg: 'Leave Approved', leave });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/review/:leaveId/reject', auth, async (req, res) => {
    const { leaveId } = req.params;
    const { managerComment } = req.body;

    try {
        if (!['Manager', 'Admin'].includes(req.user.role)) {
            return res.status(403).json({ msg: 'Forbidden' });
        }

        const leave = await Leave.findById(leaveId);
        if (!leave) return res.status(404).json({ msg: 'Leave not found' });

       


        leave.status = 'Rejected';
        leave.managerComment = managerComment || null;
        leave.reviewedAt = new Date();
        await leave.save();

        res.status(200).json({ msg: 'Leave Rejected', leave });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


router.get('/pending', auth, async (req, res) => {
    try {
        if (!['Manager', 'Admin'].includes(req.user.role)) {
            return res.status(403).json({ msg: 'Forbidden' });
        }

       
        const pending = await Leave.find({ status: 'Pending' }).sort({ reviewedAt: -1 });

        res.status(200).json(pending);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


router.get('/history/:employeeId', auth, async (req, res) => {
    try {
        const targetEmployeeId = req.params.employeeId;

        
        if (req.user.role === 'Employee' && req.user.employeeId !== targetEmployeeId) {
            return res.status(403).json({ msg: 'Forbidden' });
        }

        
        if (req.user.role === 'Manager') {
            const employee = await Employee.findOne({ employeeId: targetEmployeeId }).select('managerId');
            if (!employee || employee.managerId !== req.user.employeeId) {
                return res.status(403).json({ msg: 'Forbidden' });
            }
        }

        const history = await Leave.find({ employeeId: targetEmployeeId }).sort({ reviewedAt: -1 });

        
        res.status(200).json(history);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;

