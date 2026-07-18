const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');
const auth = require('../middleware/auth');


router.post('/mark', auth, async (req, res) => {
    const { employeeId, name, latitude, longitude, type, reason } = req.body;

    console.log('[attendance/mark] body:', req.body);

    const officeLatitude = 13.146830;
    const officeLongitude = 77.618597;


    
    const OFFICE_RADIUS_METERS = 200;

    function haversineDistanceMeters(lat1, lng1, lat2, lng2) {
        const R = 6371000; // Earth radius in meters
        const toRad = (deg) => (deg * Math.PI) / 180;
        const dLat = toRad(lat2 - lat1);
        const dLng = toRad(lng2 - lng1);
        const a =
            Math.sin(dLat / 2) ** 2 +
            Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }


    try {
            const latNum = Number(latitude);
            const lngNum = Number(longitude);
            if (!Number.isFinite(latNum) || !Number.isFinite(lngNum)) {
                return res.status(400).json({ msg: 'Invalid latitude/longitude' });
            }

            
            if (type === 'Manual' && !reason) {
                return res.status(400).json({ msg: 'Reason is required for manual attendance.' });
            }

            const distanceMeters = haversineDistanceMeters(latNum, lngNum, officeLatitude, officeLongitude);

            console.log('[attendance/mark] incoming:', { latitude, longitude, latNum, lngNum, officeLatitude, officeLongitude, distanceMeters, type });

            if (distanceMeters > OFFICE_RADIUS_METERS && type !== 'Manual') {
                return res.status(400).json({
                    msg: 'You are not within the office radius. Provide a reason.',
                    // helpful during debugging; can be removed later
                    debug: { distanceMeters, radiusMeters: OFFICE_RADIUS_METERS }
                });
            }


            
            if (req.user.role === 'Employee' && req.user.employeeId !== employeeId) {
                return res.status(403).json({ msg: 'Forbidden' });
            }

const attendance = new Attendance({
            employeeId,
            name,
            location: `Lat: ${latitude}, Long: ${longitude}`,
            time: new Date().toLocaleTimeString(),
            type: reason ? 'Manual' : type,
            reason,
        });

        await attendance.save();
        res.status(200).json({ msg: 'Attendance Marked Successfully', attendance });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


router.get('/history/:employeeId', auth, async (req, res) => {
    try {
        const { employeeId } = req.params;

        
        if (req.user.role === 'Employee' && req.user.employeeId !== employeeId) {
            return res.status(403).json({ msg: 'Forbidden' });
        }

       
        if (req.user.role === 'Manager') {
            
            const Employee = require('../models/Employee');
            const managed = await Employee.find({ managerId: req.user.employeeId }).select('employeeId');
            const managedIds = managed.map(m => m.employeeId);
            if (!managedIds.includes(employeeId)) {
                return res.status(403).json({ msg: 'Forbidden' });
            }
        }

        const history = await Attendance.find({ employeeId }).sort({ date: -1 });
        res.status(200).json(history);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


router.get('/history/all', auth, async (req, res) => {
    try {
        if (req.user.role !== 'Admin') {
            return res.status(403).json({ msg: 'Forbidden' });
        }

        const history = await Attendance.find({}).sort({ date: -1 });
        res.status(200).json(history);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;

