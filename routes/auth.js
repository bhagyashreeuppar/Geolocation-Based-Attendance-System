const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Employee = require('../models/Employee');


router.post('/register', async (req, res) => {
    console.log('[auth/register] req.body:', req.body);
    const { name, employeeId, role, email, password } = req.body;


    try {
        console.log('[auth/register] payload received:', { name, employeeId, role, email, passwordPresent: !!password });
        const hashedPassword = await bcrypt.hash(password, 10);
        const employee = new Employee({
            name,
            employeeId,
            department: 'N/A', 
            email,
            password: hashedPassword,
            role: role || 'Employee',
            managerId: null,
        });
        console.log('[auth/register] saving employee...');
        await employee.save();
        console.log('[auth/register] saved employee:', { id: employee._id, employeeId: employee.employeeId });

        res.status(201).json({ msg: 'Employee Registered Successfully' });
    } catch (error) {
        console.error('[auth/register] save error:', error);
        res.status(500).json({ error: error.message });
    }
});


router.post('/login', async (req, res) => {
    console.log('[auth/login] req.body:', req.body);
    const { employeeId, password } = req.body;

    try {
        console.log('[auth/login] employeeId:', employeeId);
        const employee = await Employee.findOne({ employeeId });
        console.log('[auth/login] employee found:', !!employee);
        if (!employee) return res.status(400).json({ msg: 'Employee Not Found' });

        const isMatch = await bcrypt.compare(password, employee.password);
        console.log('[auth/login] password match:', isMatch);
        if (!isMatch) return res.status(400).json({ msg: 'Invalid Credentials' });

        const token = jwt.sign({
            employeeId: employee.employeeId,
            name: employee.name,
            role: employee.role || 'Employee',
            managerId: employee.managerId || null,
        }, 'secretKey', {
            expiresIn: '1h',
        });

        res.status(200).json({ token, employee });
    } catch (error) {
        console.error('[auth/login] error:', error);
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
