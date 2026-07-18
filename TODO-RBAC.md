# TODO - RBAC (Admin/Manager/Employee)

- [ ] Update `models/Employee.js`: add `role` (default Employee) + `managerId`
- [ ] Update `models/leave.js`: add `managerId`, `managerComment`, `reviewedAt`; ensure status values include Approved
- [ ] Update `routes/auth.js`: include `role` + `managerId` in JWT payload
- [ ] Add `middleware/role.js`: helper to restrict by role
- [ ] Update `routes/attendance.js`:
  - [ ] Employee: mark + own history
  - [ ] Manager: only team history
  - [ ] Admin: all history
- [ ] Update `routes/leave.js`:
  - [ ] Employee: apply + own leave history
  - [ ] Manager: view pending for team + review endpoint (approve/reject + comment)
  - [ ] Admin: view all leave, no modify
- [ ] Update frontend redirect:
  - [ ] `public/script/auth.js` redirect based on role
  - [ ] Add manager/admin dashboard pages (minimal)
  - [ ] Add manager leave review page (minimal)
- [ ] Run server + test flows with MongoDB data

