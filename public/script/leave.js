document.addEventListener('DOMContentLoaded', () => {
    const employeeId = localStorage.getItem('employeeId');
    const employeeName = localStorage.getItem('username');
    const token = localStorage.getItem('token');

    if (!employeeId || !token) {
        window.location.href = 'login.html';
        return;
    }

    const statusMessage = document.getElementById('statusMessage');
    const leaveHistory = document.getElementById('leaveHistory');

    const role = (() => {
        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            return payload.role;
        } catch {
            return 'Employee';
        }
    })();

    const leaveForm = document.getElementById('leaveForm');

    // Only employees should submit the leave form
    if (role === 'Employee' && leaveForm) {
        // Load leave request logs
        loadLeaveHistory();

        leaveForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            showStatus('Submitting your leave application...', 'success');

            const fromDate = document.getElementById('fromDate').value;
            const toDate = document.getElementById('toDate').value;
            const reason = document.getElementById('reason').value.trim();

            if (new Date(fromDate) > new Date(toDate)) {
                showStatus('"From Date" cannot be after "To Date".', 'error');
                return;
            }

            try {
                const res = await fetch('/api/leave/apply', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        employeeId,
                        name: employeeName,
                        fromDate,
                        toDate,
                        reason
                    })
                });

                const data = await res.json();
                if (res.ok) {
                    showStatus('Leave Application Submitted Successfully!', 'success');
                    leaveForm.reset();
                    loadLeaveHistory();
                } else {
                    showStatus(data.msg || 'Failed to submit leave application.', 'error');
                }
            } catch (error) {
                showStatus('Server Error. Please try again.', 'error');
            }
        });
    } else {
        // Managers/Admin can view their own history too
        if (leaveHistory) loadLeaveHistory();
    }

    // Manager/Admin review dropzone
    const reviewSection = document.getElementById('reviewSection');
    const pendingTableBody = document.getElementById('pendingLeaveHistory');

    if (reviewSection) {
        if (role === 'Manager' || role === 'Admin') {
            reviewSection.style.display = 'block';
            loadPendingLeaves();
        } else {
            reviewSection.style.display = 'none';
        }
    }


    // Display status alerts
    function showStatus(msg, type = 'success') {
        statusMessage.textContent = msg;
        statusMessage.className = `alert alert-${type}`;
        statusMessage.style.display = 'block';
        setTimeout(() => {
            statusMessage.style.display = 'none';
        }, 5000);
    }

    async function loadPendingLeaves() {
        try {
            const res = await fetch('/api/leave/pending', {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (!res.ok) throw new Error('Could not fetch pending leave requests.');
            const data = await res.json();

            pendingTableBody.innerHTML = '';
            if (data.length === 0) {
                pendingTableBody.innerHTML = '<tr><td colspan="6" style="color: var(--text-secondary);">No pending requests.</td></tr>';
                return;
            }

            data.forEach(item => {
                const tr = document.createElement('tr');

                const fDate = new Date(item.fromDate).toLocaleDateString(undefined, {
                    year: 'numeric', month: 'short', day: 'numeric'
                });
                const tDate = new Date(item.toDate).toLocaleDateString(undefined, {
                    year: 'numeric', month: 'short', day: 'numeric'
                });

                tr.innerHTML = `
                    <td>${item.name || '-'}</td>
                    <td>${fDate}</td>
                    <td>${tDate}</td>
                    <td>${item.reason || '-'}</td>
                    <td>
                        <input type="text" class="managerCommentInput" placeholder="Optional comment" />
                    </td>
                    <td>
                        <div style="display:flex; gap:10px; flex-wrap:wrap;">
                            <button class="btn-success" data-action="approve" data-id="${item._id}">Approve</button>
                            <button class="btn-danger" data-action="reject" data-id="${item._id}">Reject</button>
                        </div>
                    </td>
                `;

                pendingTableBody.appendChild(tr);
            });

            pendingTableBody.querySelectorAll('button[data-action]').forEach(btn => {
                btn.addEventListener('click', () => handleReview(btn));
            });
        } catch (err) {
            pendingTableBody.innerHTML = '<tr><td colspan="6" style="color: var(--error-color);">Failed to load pending requests.</td></tr>';
        }
    }

    async function handleReview(btn) {
        const leaveId = btn.getAttribute('data-id');
        const action = btn.getAttribute('data-action');

        const row = btn.closest('tr');
        const commentInput = row.querySelector('.managerCommentInput');
        const managerComment = commentInput ? commentInput.value.trim() : '';

        try {
            const endpoint = action === 'approve'
                ? `/api/leave/review/${leaveId}/approve`
                : `/api/leave/review/${leaveId}/reject`;

            const res = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ managerComment })
            });

            const data = await res.json();
            if (res.ok) {
                showStatus(data.msg || 'Action completed successfully.', 'success');
                await loadPendingLeaves();
                // Refresh my own history as well
                await loadLeaveHistory();
            } else {
                showStatus(data.msg || 'Failed to update leave request.', 'error');
            }
        } catch {
            showStatus('Server Error. Please try again.', 'error');
        }
    }

    // Fetch and display leave request logs for current logged in employee
    async function loadLeaveHistory() {
        try {
            const res = await fetch(`/api/leave/history/${employeeId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (!res.ok) throw new Error('Could not fetch leave history.');
            const data = await res.json();

            leaveHistory.innerHTML = '';

            if (data.length === 0) {
                leaveHistory.innerHTML = '<tr><td colspan="4" style="color: var(--text-secondary);">No leave applications found.</td></tr>';
                return;
            }

            data.forEach(item => {
                const tr = document.createElement('tr');

                const fDate = new Date(item.fromDate).toLocaleDateString(undefined, {
                    year: 'numeric', month: 'short', day: 'numeric'
                });
                const tDate = new Date(item.toDate).toLocaleDateString(undefined, {
                    year: 'numeric', month: 'short', day: 'numeric'
                });

                let badgeClass = 'badge-pending';
                if (item.status === 'Approved') badgeClass = 'badge-accepted';
                if (item.status === 'Rejected') badgeClass = 'badge-rejected';
                if (item.status === 'Accepted') badgeClass = 'badge-accepted';

                tr.innerHTML = `
                    <td>${fDate}</td>
                    <td>${tDate}</td>
                    <td>${item.reason}</td>
                    <td><span class="badge ${badgeClass}">${item.status}</span></td>
                `;
                leaveHistory.appendChild(tr);
            });
        } catch (err) {
            leaveHistory.innerHTML = '<tr><td colspan="4" style="color: var(--error-color);">Failed to load history.</td></tr>';
        }
    }
});

