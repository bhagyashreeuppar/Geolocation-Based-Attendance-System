document.addEventListener('DOMContentLoaded', () => {
    const employeeId = localStorage.getItem('employeeId');
    const employeeName = localStorage.getItem('username');
    const token = localStorage.getItem('token');

    if (!employeeId || !token) {
        window.location.href = 'login.html';
        return;
    }

    const role = (() => {
        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            return payload.role;
        } catch {
            return 'Employee';
        }
    })();

    const checkInBtn = document.getElementById('checkInBtn');
    const checkOutBtn = document.getElementById('checkOutBtn');
    const manualCheckInBtn = document.getElementById('manualCheckInBtn');
    const reasonInput = document.getElementById('reason');
    const statusMessage = document.getElementById('statusMessage');
    const attendanceHistory = document.getElementById('attendanceHistory');

    // Load history on start
    loadAttendanceHistory();


    // Event Listeners
    checkInBtn.addEventListener('click', () => markAttendance('Check-In'));
    checkOutBtn.addEventListener('click', () => markAttendance('Check-Out'));
    manualCheckInBtn.addEventListener('click', markManualAttendance);

    // Get current geolocation
    function getCoords() {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(new Error('Geolocation is not supported by your browser.'));
                return;
            }
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    resolve({
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude
                    });
                },
                (error) => {
                    let msg = 'Unable to retrieve location.';
                    if (error.code === error.PERMISSION_DENIED) {
                        msg = 'Location access denied. Please enable location permissions in your browser.';
                    }
                    reject(new Error(msg));
                },
                { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
            );
        });
    }


    // Display status alerts
    function showStatus(msg, type = 'success') {
        statusMessage.textContent = msg;
        statusMessage.className = `alert alert-${type}`;
        statusMessage.style.display = 'block';
        setTimeout(() => {
            statusMessage.style.display = 'none';
        }, 6000);
    }

    // Mark Standard Attendance (Check-In or Check-Out)
    async function markAttendance(type) {
        showStatus('Retrieving coordinates...', 'success');
        try {
            const coords = await getCoords();
            const res = await fetch('/api/attendance/mark', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    employeeId,
                    name: employeeName,
                    latitude: coords.latitude,
                    longitude: coords.longitude,
                    type
                })
            });

            const data = await res.json();
            if (res.ok) {
                showStatus(`${type} Marked Successfully!`, 'success');
                loadAttendanceHistory();
            } else {
                showStatus(data.msg || 'Failed to mark attendance', 'error');
            }
        } catch (error) {
            // Non-breaking fallback: if location permission denied and user provided a reason,
            // allow the manual path.
            if (reasonInput && reasonInput.value && error && /access denied|PERMISSION_DENIED/i.test(error.message || '')) {
                showStatus('Location permission denied. Submitting manual check-in instead...', 'success');
                await markManualAttendance();
                return;
            }
            showStatus(error.message || 'Server Error. Please try again.', 'error');
        }
    }


    // Mark Manual Attendance (when outside office radius)
    async function markManualAttendance() {
        const reason = reasonInput.value.trim();
        if (!reason) {
            showStatus('Please provide a reason for manual check-in.', 'error');
            return;
        }

        showStatus('Retrieving coordinates...', 'success');
        try {
            const coords = await getCoords();
            const token = localStorage.getItem('token');
            const res = await fetch('/api/attendance/mark', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    ...(token ? { Authorization: `Bearer ${token}` } : {})
                },
                body: JSON.stringify({
                    employeeId,
                    name: employeeName,
                    latitude: coords.latitude,
                    longitude: coords.longitude,
                    type: 'Manual',
                    reason
                })
            });

            const data = await res.json();
            if (res.ok) {
                showStatus('Manual Check-In Marked Successfully!', 'success');
                reasonInput.value = '';
                loadAttendanceHistory();
            } else {
                showStatus(data.msg || 'Failed to mark manual attendance', 'error');
            }
        } catch (error) {
            showStatus(error.message || 'Server Error. Please try again.', 'error');
        }
    }

    // Fetch and display attendance logs
    async function loadAttendanceHistory() {
        try {
            const res = role === 'Admin'
                ? await fetch('/api/attendance/history/all', { headers: { Authorization: `Bearer ${token}` } })
                : await fetch(`/api/attendance/history/${employeeId}`, { headers: { Authorization: `Bearer ${token}` } });

            if (!res.ok) throw new Error('Could not fetch attendance history.');
            const data = await res.json();

            attendanceHistory.innerHTML = '';

            if (data.length === 0) {
                attendanceHistory.innerHTML = '<tr><td colspan="5" style="color: var(--text-secondary);">No attendance records found.</td></tr>';
                return;
            }


            data.forEach(log => {
                const tr = document.createElement('tr');
                
                // Format Date
                const dateObj = new Date(log.date);
                const formattedDate = dateObj.toLocaleDateString(undefined, {
                    year: 'numeric', month: 'short', day: 'numeric'
                });

                // Badge styling
                let badgeClass = 'badge-checkin';
                if (log.type === 'Check-Out') badgeClass = 'badge-checkout';
                if (log.type === 'Manual') badgeClass = 'badge-manual';

                tr.innerHTML = `
                    <td>${formattedDate}</td>
                    <td>${log.time || '-'}</td>
                    <td><span class="badge ${badgeClass}">${log.type}</span></td>
                    <td><code style="color: #cbd5e1;">${log.location || '-'}</code></td>
                    <td>${log.reason || '-'}</td>
                `;
                attendanceHistory.appendChild(tr);
            });
        } catch (err) {
            attendanceHistory.innerHTML = '<tr><td colspan="5" style="color: var(--error-color);">Failed to load history.</td></tr>';
        }
    }
});
